/// <reference types="vitest/config" />
import { globSync } from 'glob';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import {
  type ConfigEnv,
  type Plugin,
  type UserConfig,
  defineConfig,
} from 'vite';
import dts from 'vite-plugin-dts';

import react from '@vitejs/plugin-react';

import { getDsWorkspacePackages } from './scripts/vite/ds-workspace-map';
import { ensureGeneratedSources } from './scripts/vite/ensure-generated-sources';
import { stripPreloadHelperPlugin } from './scripts/vite/strip-preload-helper-plugin';
import { stubLessImportsPlugin } from './scripts/vite/stub-less-plugin';

const __dirname = dirname(fileURLToPath(import.meta.url));

const isTestRun = (_config: UserConfig, env: ConfigEnv): boolean =>
  env.mode === 'test' || !!process.env.VITEST;

/**
 * Opts a run back out of resolving *bare* @synerise/* imports from source. Deep /dist/ subpaths
 * keep redirecting either way — the exports map sends `./dist/icons/M` to `dist/icons/M.js`, which
 * does not exist (the built file is `M/index.js`), so those imports resolve only through the
 * redirect. Turning that off as well would not restore any state this repo ever ran in.
 */
const bareImportsFromSource = (): boolean =>
  process.env.DS_TEST_FROM_SOURCE !== '0';

/**
 * Resolves workspace @synerise/* imports to the sibling package's src/ during tests, rather
 * than following the pnpm symlink into its built dist/. Without this a cross-package change
 * stays invisible to the consumer's specs until the dependency is rebuilt, and a package
 * imported both bare and through a deep /dist/ path is loaded twice — two module instances,
 * so two React contexts and two styled-components registries.
 *
 * A bare specifier resolves to the src entry derived from the package's own manifest; a
 * /dist/ subpath swaps that one leading segment for src, which is exact because dist mirrors
 * src 1:1 (rollup preserveModulesRoot: 'src'). Any other subpath is left to the exports map.
 *
 * Depends on the generated sources checked by ensureGeneratedSources (`pnpm run generate`).
 * Set DS_TEST_RESOLVE_DEBUG=1 to log every redirect.
 */
function dsTestSourceRedirectPlugin(): Plugin {
  const SCOPED_PACKAGE_PATTERN = /^(@[^/]+\/[^/]+)(\/.*)?$/;
  const JS_EXTENSION_PATTERN = /\.(js|jsx|mjs|cjs)$/;
  const debug = !!process.env.DS_TEST_RESOLVE_DEBUG;
  const warned = new Set<string>();

  return {
    name: 'ds-test-source-redirect',
    enforce: 'pre',
    apply: isTestRun,
    async resolveId(source, importer, options) {
      if (
        !source.startsWith('@') ||
        source.includes('\0') ||
        source.includes('?')
      ) {
        return null;
      }

      const match = SCOPED_PACKAGE_PATTERN.exec(source);
      if (!match) {
        return null;
      }

      const [, packageName, subpath = ''] = match;
      const pkg = getDsWorkspacePackages(__dirname).get(packageName);
      if (!pkg) {
        return null;
      }

      let target: string;
      if (!subpath) {
        if (!bareImportsFromSource()) {
          return null;
        }
        target = pkg.bareEntry;
      } else if (subpath === '/dist' || subpath.startsWith('/dist/')) {
        target = resolve(pkg.dir, `src${subpath.slice('/dist'.length)}`);
      } else if (pkg.subpathEntries.has(subpath)) {
        // A declared subpath export (e.g. @synerise/ds-core/testing). Left to the exports
        // map it would load from dist while the rest of the package loads from src — two
        // module instances of the same package, so two React contexts.
        target = pkg.subpathEntries.get(subpath) as string;
      } else {
        return null;
      }

      const resolveOptions = { ...options, skipSelf: true };
      let resolved = await this.resolve(target, importer, resolveOptions);
      // dist keeps a .js extension where the source is .ts/.tsx.
      if (!resolved && JS_EXTENSION_PATTERN.test(target)) {
        resolved = await this.resolve(
          target.replace(JS_EXTENSION_PATTERN, ''),
          importer,
          resolveOptions,
        );
      }

      if (resolved) {
        if (debug) {
          console.info(`[ds-test-source-redirect] ${source} -> ${resolved.id}`);
        }
        return resolved;
      }

      // Subpaths that exist only as build output stay on dist; say so once so the staleness
      // is visible rather than silent.
      if (!warned.has(source)) {
        warned.add(source);
        console.warn(
          `[ds-test-source-redirect] no source for "${source}" (looked for ${target}); ` +
            'using the built dist copy, which may be stale.',
        );
      }
      return null;
    },
  };
}

/**
 * Stops a test run whose checkout lacks the generated sources, before the resolver turns it
 * into an opaque "Failed to resolve import" trace. configResolved is the earliest awaited
 * hook and runs once per process in the main thread; buildStart never fires under Vitest,
 * which is why the per-package preBuildPlugin does not cover this.
 */
function dsEnsureGeneratedSourcesPlugin(): Plugin {
  return {
    name: 'ds-ensure-generated-sources',
    enforce: 'pre',
    apply: isTestRun,
    configResolved() {
      ensureGeneratedSources(__dirname);
    },
  };
}

export interface ViteConfigOptions {
  /** Additional plugins to include */
  plugins?: Plugin[];
  /** Custom external dependencies (merged with defaults) */
  external?: (string | RegExp)[];
  /** Override default config */
  configOverride?: Partial<UserConfig>;
}

/**
 * Creates a Vite configuration for building a design system package.
 * Outputs individual ESM files (not bundled) to maintain backward compatibility.
 *
 * @param packageName - The package name (e.g., '@synerise/ds-button')
 * @param options - Configuration options
 */
export const createViteConfig = (
  packageName: string,
  options: ViteConfigOptions = {},
) => {
  const { plugins = [], external = [], configOverride = {} } = options;

  // Default external dependencies - these won't be bundled
  const defaultExternal = [
    'react',
    'react-dom',
    'react/jsx-runtime',
    'react-is',
    'prop-types',
    /^@synerise\/ds-/, // All design system packages
    'styled-components',
    /^lodash/,
    /^ramda/,
    '@floating-ui/react',
    '@floating-ui/react-dom',
    'date-fns',
    /^date-fns\//,
    'date-fns-tz',
    'react-intl',
    /^react-intl\//,
    'flat',
    'color',
    'highlight.js',
    'tinycolor2',
    'fuse.js',
    'react-window',
    'nanoid',
    'classnames',
    'react-scrollbars-custom',
    'react-perfect-scrollbar',
    'moment',
    'dayjs',
    'deepmerge',
    'react-hot-toast',
    '@testing-library/react',
    '@testing-library/dom',
    /^@testing-library\//,
    /^@formatjs\//,
  ];

  const allExternal = [...defaultExternal, ...external];

  const cwd = process.cwd();

  // Discover all source files as entry points to maintain 1:1 src→dist mapping.
  // This is needed because packages use deep imports (e.g., ds-date-picker/dist/fns).
  const findInputFiles = () => {
    const files = globSync('src/**/*.{ts,tsx}', {
      cwd,
      ignore: [
        '**/*.spec.ts',
        '**/*.spec.tsx',
        '**/*.test.ts',
        '**/*.test.tsx',
        '**/*.test-d.ts',
        '**/*.stories.tsx',
        '**/*.figma.tsx',
        '**/stories/**',
        '**/__tests__/**',
        '**/__specs__/**',
        '**/__mocks__/**',
      ],
    });
    return Object.fromEntries(
      files.map((f) => [
        f.replace(/^src\//, '').replace(/\.(ts|tsx)$/, ''),
        resolve(cwd, f),
      ]),
    );
  };

  const isExternal = (id: string) =>
    allExternal.some((pattern) =>
      typeof pattern === 'string'
        ? id === pattern || id.startsWith(pattern + '/')
        : pattern.test(id),
    );

  // Rollup plugin that marks bare imports as external before Vite resolves them
  // to absolute node_modules paths. Without this, unlisted deps get resolved to
  // absolute paths (/builds/.../node_modules/...) which aren't portable.
  const externalizeDepPlugin = (): Plugin => ({
    name: 'externalize-deps',
    enforce: 'pre',
    apply: 'build',
    resolveId(source) {
      // Skip relative, absolute, and virtual module imports
      if (
        source.startsWith('.') ||
        source.startsWith('/') ||
        source.startsWith('\0')
      ) {
        return null;
      }
      // All bare specifiers are dependencies — mark external before Vite resolves them
      return { id: source, external: true };
    },
  });

  // External function for rollupOptions — catches any remaining resolved paths
  const externalFn = (id: string) => {
    if (id.includes('node_modules')) {
      return true;
    }
    return isExternal(id);
  };

  // Base rollupOptions — use all source files as inputs for 1:1 mapping
  const baseRollupOptions = {
    input: findInputFiles(),
    external: externalFn,
    preserveEntrySignatures: 'strict' as const,
    output: {
      preserveModules: true,
      preserveModulesRoot: 'src',
      entryFileNames: '[name].js',
      format: 'es' as const,
      dir: 'dist',
      interop: 'auto' as const,
      exports: 'named' as const,
    },
  };

  // Merge rollupOptions from configOverride if provided
  const rollupOptions = {
    ...baseRollupOptions,
    ...(configOverride.build?.rollupOptions || {}),
    // Always preserve input and external from base
    input:
      configOverride.build?.rollupOptions?.input || baseRollupOptions.input,
    external: externalFn,
    output: {
      ...baseRollupOptions.output,
      ...(configOverride.build?.rollupOptions?.output || {}),
    },
  };

  return defineConfig({
    plugins: [
      // Fail early when a checkout has no generated sources to resolve against
      dsEnsureGeneratedSourcesPlugin(),
      // Resolve @synerise/* (bare and /dist/*) from the sibling's src during tests
      dsTestSourceRedirectPlugin(),
      // Mark bare imports as external before Vite resolves them to absolute paths
      externalizeDepPlugin(),
      // Stub LESS imports (we compile them separately)
      stubLessImportsPlugin(),
      // Keep Vite's __vitePreload helper out of dist - it collides with the one a
      // consuming app's own Vite injects, and no Vite consumer can bundle us with it
      stripPreloadHelperPlugin(),
      // React plugin with styled-components support
      react({
        babel: {
          plugins: [
            [
              'babel-plugin-styled-components',
              {
                displayName: true,
                fileName: true,
                ssr: true,
                pure: true,
              },
            ],
          ],
        },
      }),
      // Custom plugins first (e.g. pre-build scripts that generate source files)
      ...plugins,
      // TypeScript declaration files (must run after pre-build plugins)
      dts({
        insertTypesEntry: false, // Don't modify package.json
        copyDtsFiles: true,
        outDir: 'dist',
        include: ['src/**/*'],
        exclude: [
          '**/*.spec.ts',
          '**/*.spec.tsx',
          '**/*.test.ts',
          '**/*.test.tsx',
          '**/*.test-d.ts',
          '**/*.stories.tsx',
          '**/*.figma.tsx',
          '**/stories/**',
          '**/__tests__/**',
          '**/__specs__/**',
          '**/__spec__/**',
          '**/__mocks__/**',
          '**/jest.ts',
          '**/jest.tsx',
        ],
        compilerOptions: {
          declarationMap: false,
          sourceMap: false,
          paths: {},
        },
      }),
    ],
    css: {
      preprocessorOptions: {
        less: {
          javascriptEnabled: true,
          // Enable npm imports with ~ prefix
          modifyVars: {},
          // Use current process directory for node_modules resolution
          paths: [resolve(process.cwd(), 'node_modules')],
        },
      },
      // Don't inject CSS into JS - we'll handle CSS separately
      modules: {
        localsConvention: 'camelCase',
      },
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      // Don't minify to maintain readability
      minify: false,
      sourcemap: false,
      rollupOptions,
      // Allow for large module warnings (design system has complex components)
      chunkSizeWarningLimit: 1000,
      ...(configOverride.build || {}),
    },
    resolve: {
      alias: {
        // Handle .jsx imports (transform to .js)
        '.jsx': '.js',
        // Mock react-window in tests
        'react-window': resolve(
          __dirname,
          './config/vitest/__mocks__/reactWindowMock.js',
        ),
      },
      extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
      // Deduplicate packages that must be singletons (shared context)
      dedupe: ['styled-components', 'react', 'react-dom'],
    },
    // Optimize dependencies
    optimizeDeps: {
      include: ['react', 'react-dom'],
      exclude: ['@synerise/ds-*'],
    },
    // Vitest configuration
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: [resolve(__dirname, './config/vitest/setup.ts')],
      include: ['src/**/*.{spec,test}.{ts,tsx}'],
      server: {
        deps: {
          // Its styles entries import CSS, which Node cannot load; inlined, Vite handles it.
          inline: [/@synerise\/nucleon/],
        },
      },
    },
    // Spread remaining config overrides (except build which we handle above)
    ...Object.fromEntries(
      Object.entries(configOverride).filter(([key]) => key !== 'build'),
    ),
  });
};

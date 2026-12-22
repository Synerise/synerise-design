import type { Plugin } from 'vite';

/**
 * Lets a Vite app build bundle a dependency that ships Vite's `__vitePreload` helper.
 *
 * `@synerise/nucleon` 0.9 builds like the DS packages did before `stripPreloadHelperPlugin`
 * (see strip-preload-helper-plugin.ts): not as a `build.lib`, so its dist wraps every dynamic
 * import in `__vitePreload` and imports the helper from `_virtual/preload-helper.js`. The app's
 * own Vite then wraps the same dynamic import again and prepends its own
 * `import { __vitePreload }`, because it only looks for a `const __vitePreload =`, and the build
 * dies with "Identifier `__vitePreload` has already been declared".
 *
 * Before Vite sees the module, the dependency's helper is renamed and made a pass-through: the
 * call runs its loader, and the app's Vite wraps the bare `import()` inside with its own helper and
 * the right chunk URLs. The dependency's preload list, dist-relative paths that are wrong once the
 * app re-bundles it, is no longer preloaded. Its `__vite__mapDeps` is renamed too, so it cannot
 * meet the one the app's Vite adds to the chunk.
 */

const HELPER_IMPORT =
  /^import\s*\{\s*__vitePreload\s*\}\s*from\s*["'][^"']*_virtual\/preload-helper(?:\.js)?["'];?[^\S\n]*$/m;

const PASS_THROUGH = 'const __dependencyPreload = (load) => load();';

/** The module with its own preload helper turned into a pass-through, or `null` if it has none. */
export const unwrapDependencyPreload = (code: string): string | null => {
  if (!HELPER_IMPORT.test(code)) {
    return null;
  }
  return code
    .replace(HELPER_IMPORT, PASS_THROUGH)
    .replace(/\b__vitePreload\(/g, '__dependencyPreload(')
    .replace(/\b__vite__mapDeps\b/g, '__dependency__mapDeps');
};

/** Applies `unwrapDependencyPreload` to the modules whose id `include` matches, in a build. */
export function unwrapDependencyPreloadPlugin(include: RegExp): Plugin {
  return {
    name: 'ds-unwrap-dependency-preload',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (!include.test(id) || !code.includes('__vitePreload')) {
        return null;
      }
      const unwrapped = unwrapDependencyPreload(code);
      if (unwrapped === null || unwrapped.includes('__vitePreload')) {
        this.error(
          `${id} uses __vitePreload in a shape unwrapDependencyPreload does not know; ` +
            'update scripts/vite/unwrap-dependency-preload-plugin.ts.',
        );
      }
      return { code: unwrapped, map: null };
    },
  };
}

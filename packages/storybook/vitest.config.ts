import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import path from 'path';
import { defineConfig } from 'vitest/config';

const monorepoRoot = path.resolve(__dirname, '../..');

const configDir = path.resolve(__dirname, '.storybook');

// A new object per project: Vitest names each browser instance in place.
const browser = () => ({
  enabled: true,
  headless: true,
  provider: playwright(),
  instances: [{ browser: 'chromium' as const }],
});

export default defineConfig({
  server: {
    fs: {
      allow: [monorepoRoot],
    },
  },
  optimizeDeps: {
    include: [
      'storybook/actions',
      'storybook/test',
      'storybook-addon-mock-date',
      'react',
      'react-dom',
      'react-intl',
      'styled-components',
      'dayjs',
      'dayjs/**',
      'moment',
      'copy-to-clipboard',
      'react-window',
      '@faker-js/faker',
      '@testing-library/react',
    ],
  },
  test: {
    projects: [
      {
        extends: true,
        plugins: [storybookTest({ configDir })],
        test: { name: 'storybook', browser: browser() },
      },
      {
        // The stories of components with a Nucleon adapter, rendered under design="nucleon".
        extends: true,
        plugins: [
          storybookTest({
            configDir,
            tags: { include: ['nucleon-adapted'] },
            initialGlobals: { dsDesign: 'nucleon' },
          }),
        ],
        test: { name: 'storybook-nucleon', browser: browser() },
      },
    ],
  },
});

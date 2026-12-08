import { defineConfig, mergeConfig } from 'vitest/config';

import { baseConfig } from '@grasdouble/lufa_config_vitest';

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      include: ['src/**/*.test.ts'],
      environmentOptions: {
        happyDOM: { settings: { disableCSSFileLoading: true, handleDisabledFileLoadingAsSuccess: true } },
      },
      coverage: {
        // Browser startup and cross-parcel navigation are exercised by the Playwright suite.
        exclude: [...(baseConfig.test?.coverage?.exclude ?? []), 'src/main.ts', 'src/portfolio/navigation.ts'],
        thresholds: {
          statements: 99,
          branches: 99,
          functions: 99,
          lines: 99,
        },
      },
    },
  })
);

import { defineConfig, mergeConfig } from 'vitest/config';

import { baseConfig } from '@grasdouble/lufa_config_vitest';

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      environmentOptions: {
        happyDOM: { settings: { disableJavaScriptFileLoading: true, handleDisabledFileLoadingAsSuccess: true } },
      },
      coverage: {
        thresholds: {
          statements: 77,
          branches: 89,
          functions: 79,
          lines: 76,
        },
      },
    },
  })
);

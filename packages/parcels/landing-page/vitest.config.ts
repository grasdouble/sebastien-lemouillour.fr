import { defineConfig, mergeConfig } from 'vitest/config';

import { baseConfig } from '@grasdouble/lufa_config_vitest';

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      coverage: {
        exclude: ['src/components/sections/SectionDivider/SectionDivider.tsx'],
        thresholds: {
          statements: 96,
          branches: 99,
          functions: 94,
          lines: 99,
        },
      },
    },
  })
);

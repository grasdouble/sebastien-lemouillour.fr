import { defineConfig, mergeConfig } from 'vitest/config';

import { baseConfig } from '@grasdouble/lufa_config_vitest';

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      coverage: {
        exclude: ['src/components/sections/SectionDivider/SectionDivider.tsx'],
        thresholds: {
          statements: 20,
          branches: 32,
          functions: 41,
          lines: 21,
        },
      },
    },
  })
);

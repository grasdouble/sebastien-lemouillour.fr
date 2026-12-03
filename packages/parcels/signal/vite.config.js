import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';
import { externalizeDeps } from 'vite-plugin-externalize-deps';

export default defineConfig({
  plugins: [
    react(),
    cssInjectedByJsPlugin(),
    externalizeDeps({
      deps: false,
      devDeps: false,
      optionalDeps: false,
      peerDeps: true,
      nodeBuiltins: true,
    }),
  ],
  build: {
    lib: {
      formats: ['es'],
      entry: 'src/parcel.tsx',
      fileName: () => 'signal.mjs',
    },
    sourcemap: true,
    rolldownOptions: {
      output: {
        banner: `/*!\n${readFileSync(new URL('../../shared/src/portfolio/assets/skills/THIRD_PARTY_NOTICES', import.meta.url), 'utf8')}*/`,
      },
    },
  },
  server: { port: 4104, strictPort: true },
  preview: { port: 4104, strictPort: true },
});

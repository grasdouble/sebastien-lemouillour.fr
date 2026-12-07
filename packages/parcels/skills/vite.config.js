import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';
import { externalizeDeps } from 'vite-plugin-externalize-deps';

import sitemapPlugin from '@grasdouble/slm_plugin_vite_sitemap-generator';
import { getPortfolioPath } from '@grasdouble/slm_shared/portfolio-routes';

export default defineConfig({
  plugins: [
    react(),
    cssInjectedByJsPlugin(),
    sitemapPlugin({
      urls: [{ loc: getPortfolioPath('skills'), changefreq: 'monthly' }],
    }),
    externalizeDeps({
      deps: false,
      devDeps: false,
      optionalDeps: false,
      peerDeps: true,
      nodeBuiltins: true,
    }),
  ],
  build: {
    minify: true,
    assetsDir: 'assets',
    lib: {
      assetsDir: 'assets',
      formats: ['es'],
      entry: {
        index: 'src/parcel.tsx',
      },
      fileName: () => 'skills.mjs',
      preserveEntrySignatures: 'strict',
    },
    sourcemap: true,
    rolldownOptions: {
      output: {
        banner: `/*!\n${readFileSync(new URL('./src/assets/skills/THIRD_PARTY_NOTICES', import.meta.url), 'utf8')}*/`,
      },
    },
  },
  server: {
    port: 4104,
    hmr: true,
  },
  preview: {
    port: 4104,
  },
});

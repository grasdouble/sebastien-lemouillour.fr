import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';
import { externalizeDeps } from 'vite-plugin-externalize-deps';

import sitemapPlugin from '@grasdouble/slm_plugin_vite_sitemap-generator';
import { getStudioPath, STUDIO_SECTIONS } from '@grasdouble/slm_shared/portfolio-routes';

export default defineConfig({
  plugins: [
    react(),
    cssInjectedByJsPlugin(),
    sitemapPlugin({
      urls: [
        { loc: '/', changefreq: 'monthly', priority: '1.0' },
        ...STUDIO_SECTIONS.map((section) => ({ loc: getStudioPath(section), changefreq: 'monthly' })),
      ],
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
      fileName: () => 'home.mjs',
      preserveEntrySignatures: 'strict',
    },
    sourcemap: true,
    rolldownOptions: {
      output: {
        banner: `/*!\n${readFileSync(new URL('../../shared/src/portfolio/assets/skills/THIRD_PARTY_NOTICES', import.meta.url), 'utf8')}*/`,
      },
    },
  },
  server: {
    port: 4101,
    hmr: true,
  },
  preview: {
    port: 4101,
  },
});

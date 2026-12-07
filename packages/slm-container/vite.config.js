import { fileURLToPath } from 'node:url';
import { build, defineConfig } from 'vite';
import { externalizeDeps } from 'vite-plugin-externalize-deps';

import reactPreamblePlugin from '@grasdouble/slm_plugin_vite_react-preamble';

import { PARCELS } from './src/parcels.ts';

const BASE_URL = 'https://sebastien-lemouillour.fr';

function buildSitemapIndex(entries) {
  const toEntry = ({ loc, lastmod }) =>
    `  <sitemap>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map(toEntry).join('\n')}\n</sitemapindex>\n`;
}

/**
 * Emits dist/sitemap.xml as a sitemapindex referencing each parcel's sitemap.
 * Parcel list is shared with main.ts via src/parcels.ts — single source of truth.
 */
const sitemapGeneratorPlugin = () => ({
  name: 'slm-sitemap-generator',
  generateBundle() {
    const today = new Date().toISOString().split('T')[0];
    // Alternative presentations share the canonical Studio profile.
    const indexEntries = PARCELS.filter((parcel) => 'path' in parcel && parcel.path === '/').map(({ name }) => ({
      loc: `${BASE_URL}/${name}/sitemap.xml`,
      lastmod: today,
    }));
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemapIndex(indexEntries) });
  },
});

// Keep Vite's generated entry and dev clients inert until the import map is installed.
const startupPlugin = (mode) => ({
  name: 'slm-startup',
  transformIndexHtml: {
    order: 'post',
    async handler(html) {
      const [{ output }] = await build({
        configFile: false,
        publicDir: false,
        logLevel: 'silent',
        mode,
        build: {
          write: false,
          lib: {
            entry: fileURLToPath(new URL('./src/startup.ts', import.meta.url)),
            formats: ['iife'],
            name: 'SlmStartup',
          },
        },
      });

      return {
        html: html.replace(/<script type="module"[^>]*><\/script>/g, '<template data-startup-module>$&</template>'),
        tags: [{ tag: 'script', children: output[0].code, injectTo: 'body' }],
      };
    },
  },
});

export default defineConfig(({ mode }) => {
  return {
    plugins: [
      sitemapGeneratorPlugin(),
      externalizeDeps({
        deps: false,
        devDeps: false,
        optionalDeps: false,
        peerDeps: true,
        except: [],
        nodeBuiltins: true,
      }),
      reactPreamblePlugin(),
      startupPlugin(mode),
    ],
    build: {
      target: 'esnext',
      modulePreload: false, // Single-SPA manages the loading of modules
      minify: true,
      rolldownOptions: {
        output: {
          format: 'esm',
          entryFileNames: '[name].[hash].js',
        },
      },
    },
    server: {
      port: 5173,
      cors: true,
      hmr: true,
    },
    preview: {
      port: 5173,
    },
  };
});

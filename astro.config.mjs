import { defineConfig } from 'astro/config';
import solid from '@astrojs/solid-js';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import { qconvertBuildGate } from './scripts/astro-integration.mjs';
import rehypeWrapTables from './src/lib/rehype-wrap-tables.mjs';

const SITE_URL = 'https://qconvert.app';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  output: 'static',
  integrations: [
    solid({ clientOnly: false }),
    tailwind({ applyBaseStyles: false }),
    sitemap({
      filter: (page) => !page.includes('verify-manifest.json'),
    }),
    qconvertBuildGate(),
  ],
  markdown: {
    rehypePlugins: [rehypeWrapTables],
  },
  build: {
    inlineStylesheets: 'auto',
  },
  compressHTML: true,
});

import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://khanooja.com',
  build: { inlineStylesheets: 'always' },
  prefetch: false,
  integrations: [sitemap()],
});
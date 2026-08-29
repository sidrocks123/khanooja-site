import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://khanooja.com',
  build: { inlineStylesheets: 'always' },
  prefetch: false,
});

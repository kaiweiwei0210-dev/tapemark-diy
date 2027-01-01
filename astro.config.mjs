import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://tapemarkdiy.com',
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  output: 'static',
  // Inline all CSS into each HTML page. Root-cause fix for the post-deploy
  // "unstyled / broken layout" caused by stale caches serving an old page that
  // references a new hashed /_astro/*.css filename that no longer exists.
  build: { inlineStylesheets: 'always' },
});

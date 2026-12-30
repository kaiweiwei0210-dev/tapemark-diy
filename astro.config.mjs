import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://tapemark-preview.pages.dev',
  integrations: [sitemap()],
  output: 'static',
});

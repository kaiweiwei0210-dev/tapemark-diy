import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://tapemark-diy.pages.dev',
  integrations: [sitemap()],
  output: 'static',
});

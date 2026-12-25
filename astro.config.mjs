import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import security from './scripts/security.mjs';
import find from './scripts/find.mjs';

export default defineConfig({
  site: 'https://discreetcoffee.co.uk',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') }), find(), security()],
});

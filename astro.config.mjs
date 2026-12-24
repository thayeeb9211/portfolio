import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Your public address, for example https://thayeeb-portfolio.yourname.workers.dev
// It is used for canonical links, the sitemap and social previews, which are left out until it is set.
const site = process.env.SITE_URL || undefined;

export default defineConfig({
  site,
  trailingSlash: 'always',
  integrations: site ? [sitemap()] : [],
  build: { inlineStylesheets: 'never' },
  // Never inline scripts, so the Content Security Policy can forbid inline JavaScript.
  vite: { build: { assetsInlineLimit: 0 } },
});

// @ts-check
import { loadEnv } from 'vite';
import { defineConfig, envField } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';

// astro.config.mjs runs before Astro's own env loading, so `.env` must be
// read explicitly here (Astro's documented pattern) to set `site` below.
const { PUBLIC_SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

// https://astro.build/config
export default defineConfig({
  site: PUBLIC_SITE_URL,

  vite: {
    plugins: [tailwindcss()],
  },

  env: {
    schema: {
      PUBLIC_SITE_URL: envField.string({ context: 'client', access: 'public' }),
      PUBLIC_DEFAULT_LOCALE: envField.string({
        context: 'client',
        access: 'public',
        default: 'en',
      }),
      WORDPRESS_URL: envField.string({ context: 'server', access: 'public' }),
      WORDPRESS_API_URL: envField.string({ context: 'server', access: 'public' }),
      // The WordPress Page ID for the homepage — single source of truth, per
      // docs/homepage-wordpress-integration.md. Not hardcoded elsewhere.
      WORDPRESS_HOME_ID: envField.number({ context: 'server', access: 'public', default: 3779 }),
    },
  },

  integrations: [sitemap()],
});

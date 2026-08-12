import { PUBLIC_SITE_URL, PUBLIC_DEFAULT_LOCALE } from 'astro:env/client';

/**
 * Single source of truth for site-wide identity and SEO/AEO/GEO defaults.
 * Never duplicate these values inline in components — import from here.
 *
 * Content (name, description, social links) reflects what's verifiable from the
 * WordPress install today. Update once official brand/organization details are
 * confirmed — do not treat these as final copy.
 */
export const siteConfig = {
  name: 'IndiaWorks',
  url: PUBLIC_SITE_URL.replace(/\/$/, ''),
  defaultLocale: PUBLIC_DEFAULT_LOCALE,
  defaultTitle: 'IndiaWorks',
  titleTemplate: '%s | IndiaWorks',
  defaultDescription:
    'IndiaWorks connects skilled Indian professionals with German employers facing workforce shortages.',
  organization: {
    name: 'IndiaWorks',
    url: PUBLIC_SITE_URL.replace(/\/$/, ''),
    logo: `${PUBLIC_SITE_URL.replace(/\/$/, '')}/logo.png`,
  },
  social: {
    // Populate once official profiles are confirmed.
  } as Record<string, string>,
  defaultOgImage: null as string | null,
} as const;

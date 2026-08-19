import type { CTA } from '../types/marketing';

/**
 * As of Phase 6C.1, the primary/footer navigation itself is no longer
 * configured here — it's fetched and normalized dynamically from WordPress
 * (src/lib/wordpress/navigation.ts), consumed via BaseLayout → Header/Footer.
 * See docs/phase-6c.1-navigation-header-footer.md.
 *
 * The header's primary CTA is not part of WordPress's navigation content
 * (no ACF field for it, and none was added — out of this phase's scope), so
 * it stays local config. Points at /kontakt/, the real finished Contact page
 * — not /contact/, an explicit Phase 4 placeholder stub (see contact.astro's
 * own "This page is a placeholder" text) that the header was previously,
 * incorrectly, still linking to.
 */
export const headerCta: CTA = {
  label: 'Get in touch',
  url: '/kontakt/',
  style: 'primary',
};

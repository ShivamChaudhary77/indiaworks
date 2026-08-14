import type { NavLink, FooterColumn, CTA } from '../types/marketing';

/**
 * Global navigation — local/static config for Phase 4A, per the "no WordPress
 * yet" directive. Only routes that actually exist in this Astro project are
 * linked; no fabricated pages (e.g. Privacy Policy/Terms) — see
 * docs/phase-4-cms-requirements.md for what still needs building.
 */
export const primaryNav: NavLink[] = [
  { label: 'Home', url: '/' },
  { label: 'Blog', url: '/blog/' },
  { label: 'FAQ', url: '/faq/' },
];

export const headerCta: CTA = {
  label: 'Get in touch',
  url: '/contact/',
  style: 'primary',
};

export const footerColumns: FooterColumn[] = [
  {
    heading: 'Company',
    links: [
      { label: 'Home', url: '/' },
      { label: 'Contact', url: '/contact/' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Blog', url: '/blog/' },
      { label: 'FAQ', url: '/faq/' },
    ],
  },
];

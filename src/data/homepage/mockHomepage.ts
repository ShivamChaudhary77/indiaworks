import type { Homepage } from '../../types/homepage';
import { heroContent } from './hero';
import { trustBarItems } from './trustbar';
import { serviceItems } from './services';
import { audienceItems } from './audience';
import { processSteps } from './process';

/**
 * Assembles the full `Homepage` shape from the individual mock data files —
 * development/testing fallback only. Production rendering uses
 * `getHomepage()` (src/lib/wordpress/homepage.ts); this is used by
 * `src/pages/index.astro` solely when the WordPress request fails, so the
 * site degrades gracefully instead of crashing the build.
 */
export const mockHomepage: Homepage = {
  hero: heroContent,
  // Phase 6A.1 sections — no mock content authored for these; the mock is a
  // resilience fallback for when WordPress is unreachable, not a full-fidelity
  // content source, so these render as absent (each is optional/nullable on
  // the `Homepage` type) rather than inventing placeholder content here.
  certificationStrip: null,
  stats: [],
  trustBar: trustBarItems,
  services: {
    heading: 'How we help',
    description:
      'A single partner for the full international hiring process — not just introductions.',
    items: serviceItems,
    viewAllCta: null,
  },
  partnerSpotlight: null,
  whyUs: null,
  audience: {
    heading: 'Built for both sides of the hire',
    items: audienceItems,
  },
  process: {
    heading: 'How it works',
    steps: processSteps,
  },
  testimonial: null,
  pressMentions: null,
  featuredContentHeading: 'Latest insights',
  finalCta: {
    heading: 'Ready to build your international hiring pipeline?',
    description:
      "Tell us about the roles you're hiring for and we'll walk you through a realistic timeline.",
    cta: { label: 'Get in touch', url: '/contact/', style: 'primary' },
  },
};

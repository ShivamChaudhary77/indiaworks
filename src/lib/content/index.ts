import { wordpressContentSource } from './wordpress';

export type { ContentSource, GetPostsOptions, GetFAQsOptions } from './types';
export { mockContentSource } from './mock';

/**
 * The active content source. Components/pages import `content` from here and
 * never touch `mock.ts` or `wordpress.ts` directly — that's what makes the
 * source swappable without touching any component.
 *
 * Phase 3: switched to real WordPress data now that the ACF field groups
 * ("Blog", "FAQs") have "Show in REST API" enabled — see
 * docs/acf-gap-analysis.md for the full field mapping and current data
 * quality notes. `mockContentSource` (from ./mock) remains available and
 * fully maintained for local development/testing — swap back by importing
 * it here if WordPress is ever unreachable during development.
 */
export const content = wordpressContentSource;

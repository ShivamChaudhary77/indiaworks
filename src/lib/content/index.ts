import { mockContentSource } from './mock';

export type { ContentSource, GetPostsOptions, GetFAQsOptions } from './types';

/**
 * The active content source. Components/pages import `content` from here and
 * never touch `mock.ts` or `wordpress.ts` directly — that's what makes the
 * source swappable without touching any component.
 *
 * Phase 2 uses mock data per the "frontend first" directive: WordPress
 * doesn't have the editorial/AEO fields the templates need yet (see
 * docs/wordpress-acf-fields.md). Switch this to `wordpressContentSource`
 * (from ./wordpress) once those ACF fields exist.
 */
export const content = mockContentSource;

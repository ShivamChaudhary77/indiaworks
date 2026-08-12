import * as wp from '../wordpress';
import type { ContentSource } from './types';

/**
 * WordPress content source. Thin wrapper around src/lib/wordpress/* (the
 * Phase 1 REST API data layer, updated in Phase 2 to fill as much of the
 * frontend BlogPost/FAQ model as current WordPress data allows).
 *
 * Not the active source yet — see src/lib/content/index.ts. Once
 * docs/wordpress-acf-fields.md is implemented in WordPress, switch the
 * export there from `mockContentSource` to `wordpressContentSource`.
 */
export const wordpressContentSource: ContentSource = {
  getPosts: wp.getPosts,
  getPostBySlug: wp.getPostBySlug,
  getRelatedPosts: wp.getRelatedPosts,
  // WordPress has no "featured" field yet (needs an ACF field — see
  // docs/wordpress-acf-fields.md). Returning an empty list rather than
  // guessing which posts should be featured.
  getFeaturedPosts: async () => [],
  getCategories: wp.getCategories,
  getFAQs: wp.getFAQs,
  getFAQBySlug: wp.getFAQBySlug,
  getFAQCategories: wp.getFAQCategories,
};

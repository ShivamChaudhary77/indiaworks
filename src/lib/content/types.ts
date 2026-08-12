import type { BlogPost, FAQ, Category, PaginatedResult } from '../../types/content';

export interface GetPostsOptions {
  page?: number;
  perPage?: number;
  categorySlug?: string;
}

export interface GetFAQsOptions {
  categorySlug?: string;
}

/**
 * Every content source (mock, WordPress, ...) implements this. Components and
 * pages depend only on this interface via `src/lib/content/index.ts` — never
 * on a specific source — so swapping the active source later requires no
 * component changes.
 */
export interface ContentSource {
  getPosts(options?: GetPostsOptions): Promise<PaginatedResult<BlogPost>>;
  getPostBySlug(slug: string): Promise<BlogPost | null>;
  getRelatedPosts(post: BlogPost, limit?: number): Promise<BlogPost[]>;
  getFeaturedPosts(limit?: number): Promise<BlogPost[]>;
  getCategories(): Promise<Category[]>;

  getFAQs(options?: GetFAQsOptions): Promise<FAQ[]>;
  getFAQBySlug(slug: string): Promise<FAQ | null>;
  getFAQCategories(): Promise<Category[]>;
}

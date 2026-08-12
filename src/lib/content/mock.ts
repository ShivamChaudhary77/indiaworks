import { getMockPosts, getMockPostBySlug } from '../../data/mock/posts';
import { getMockFaqs, getMockFaqBySlug } from '../../data/mock/faqs';
import { mockCategories, mockFaqCategories } from '../../data/mock/categories';
import type { ContentSource, GetPostsOptions, GetFAQsOptions } from './types';
import type { BlogPost } from '../../types/content';

/** Mock content source — the active source for Phase 2 frontend development. */
export const mockContentSource: ContentSource = {
  async getPosts({ page = 1, perPage = 10, categorySlug }: GetPostsOptions = {}) {
    let items = getMockPosts();
    if (categorySlug) {
      items = items.filter((post) => post.category?.slug === categorySlug);
    }

    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const start = (page - 1) * perPage;
    const paged = items.slice(start, start + perPage);

    return {
      items: paged,
      pagination: { page, perPage, total, totalPages },
    };
  },

  async getPostBySlug(slug: string) {
    return getMockPostBySlug(slug);
  },

  async getRelatedPosts(post: BlogPost, limit = 3) {
    if (!post.category) return [];
    return getMockPosts()
      .filter((p) => p.id !== post.id && p.category?.id === post.category?.id)
      .slice(0, limit);
  },

  async getFeaturedPosts(limit = 3) {
    return getMockPosts()
      .filter((post) => post.featured)
      .slice(0, limit);
  },

  async getCategories() {
    return mockCategories;
  },

  async getFAQs({ categorySlug }: GetFAQsOptions = {}) {
    const items = getMockFaqs();
    if (!categorySlug) return items;
    return items.filter((faq) => faq.category?.slug === categorySlug);
  },

  async getFAQBySlug(slug: string) {
    return getMockFaqBySlug(slug);
  },

  async getFAQCategories() {
    return mockFaqCategories;
  },
};

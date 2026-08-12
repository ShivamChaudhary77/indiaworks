import { wpGetCollection, wpGetBySlug } from './client';
import { normalizeFeaturedImage } from './media';
import { normalizeAuthor } from './author';
import { getCategories, resolveCategories } from './categories';
import { normalizeSEO } from '../seo/normalize';
import type { WPBlogPost } from '../../types/wordpress';
import type { BlogPost, PaginatedResult, Category } from '../../types/content';

/**
 * Blog posts come from the custom `blog` post type (rest_base "blog"), which is
 * where the site's real article content lives — not the native `post` type.
 * See src/types/wordpress.ts for why.
 *
 * This is the WordPress side of the content adapter (src/lib/content/wordpress.ts
 * wraps it). It fills as much of the frontend BlogPost model (src/types/content.ts)
 * as current WordPress/AIOSEO data allows — editorial and AEO fields
 * (readingTime aside, which is computable) are not yet available from WordPress
 * and are left at their empty defaults until the ACF fields in
 * docs/wordpress-acf-fields.md exist.
 */
const BLOG_ENDPOINT = '/blog';
const WORDS_PER_MINUTE = 200;

function postUrl(slug: string): string {
  return `/blog/${slug}/`;
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function estimateReadingTime(html: string | null): number | null {
  if (!html) return null;
  const wordCount = stripHtml(html).split(' ').filter(Boolean).length;
  if (wordCount === 0) return null;
  return Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE));
}

function normalizePost(wp: WPBlogPost, categories: Category[]): BlogPost {
  const embeddedAuthor = wp._embedded?.author?.[0];
  const embeddedMedia = wp._embedded?.['wp:featuredmedia']?.[0];
  const title = wp.title.rendered;
  const excerpt = stripHtml(wp.excerpt?.rendered ?? '');
  const featuredImage = normalizeFeaturedImage(embeddedMedia, title);
  const url = postUrl(wp.slug);
  const content = wp.content?.rendered ?? null;

  return {
    id: wp.id,
    slug: wp.slug,
    title,
    excerpt,
    content,
    featuredImage,
    author: normalizeAuthor(embeddedAuthor),
    publishedAt: wp.date,
    updatedAt: wp.modified,
    category: resolveCategories(wp.categories, categories)[0] ?? null,
    // The `blog` custom post type doesn't support the `post_tag` taxonomy.
    tags: [],

    readingTime: estimateReadingTime(content),
    featured: false,
    editorNote: null,

    directAnswer: null,
    keyTakeaways: [],
    importantFacts: [],
    definitions: [],
    faq: [],

    url,
    seo: normalizeSEO({
      wpSeo: wp.aioseo_head_json,
      fallbackTitle: title,
      fallbackDescription: excerpt,
      path: url,
      image: featuredImage?.full.url ?? null,
    }),
  };
}

/**
 * Normalizes a list of raw WP posts, skipping any record that fails to
 * normalize (e.g. missing title) rather than letting one bad record fail the
 * whole page.
 */
function normalizePosts(items: WPBlogPost[], categories: Category[]): BlogPost[] {
  const posts: BlogPost[] = [];
  for (const item of items) {
    try {
      posts.push(normalizePost(item, categories));
    } catch (error) {
      console.warn(`Skipping malformed blog post (id ${item?.id}):`, error);
    }
  }
  return posts;
}

export interface GetPostsOptions {
  page?: number;
  perPage?: number;
  categorySlug?: string;
}

export async function getPosts(options: GetPostsOptions = {}): Promise<PaginatedResult<BlogPost>> {
  const { page = 1, perPage = 10, categorySlug } = options;
  const categories = await getCategories();

  let categoryId: number | undefined;
  if (categorySlug) {
    const match = categories.find((c) => c.slug === categorySlug);
    if (!match) {
      return { items: [], pagination: { page, perPage, total: 0, totalPages: 0 } };
    }
    categoryId = match.id;
  }

  const { items, total, totalPages } = await wpGetCollection<WPBlogPost>(BLOG_ENDPOINT, {
    page,
    per_page: perPage,
    _embed: true,
    categories: categoryId,
    orderby: 'date',
    order: 'desc',
  });

  return {
    items: normalizePosts(items, categories),
    pagination: { page, perPage, total, totalPages },
  };
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const [wp, categories] = await Promise.all([
    wpGetBySlug<WPBlogPost>(BLOG_ENDPOINT, slug, { _embed: true }),
    getCategories(),
  ]);
  if (!wp) return null;

  try {
    return normalizePost(wp, categories);
  } catch (error) {
    console.warn(`Failed to normalize blog post "${slug}":`, error);
    return null;
  }
}

export async function getRelatedPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
  if (!post.category) return [];

  const categories = await getCategories();
  const { items } = await wpGetCollection<WPBlogPost>(BLOG_ENDPOINT, {
    per_page: limit,
    _embed: true,
    categories: post.category.id,
    exclude: post.id,
    orderby: 'date',
    order: 'desc',
  });

  return normalizePosts(items, categories);
}

import { wpGetCollection, wpGetBySlug } from './client';
import { normalizeFeaturedImage } from './media';
import { normalizeAuthor } from './author';
import { getCategories, resolveCategories } from './categories';
import { getTags, resolveTags } from './tags';
import { getAcf, nonEmpty } from './acf';
import { normalizeSEO } from '../seo/normalize';
import type { WPBlogPost, WPBlogACF } from '../../types/wordpress';
import type {
  BlogPost,
  FAQ,
  InlineFAQItem,
  PaginatedResult,
  Category,
  Tag,
} from '../../types/content';

/**
 * Blog posts come from the custom `blog` post type — where the site's real
 * article content lives, not the native `post` type. See src/types/wordpress.ts
 * for why. As of Phase 3, its REST base is `blogs` (changed from `blog` in
 * Phase 1/2 — the WordPress team reconfigured the post type registration).
 *
 * This is the WordPress side of the content adapter (src/lib/content/wordpress.ts
 * wraps it). It fills the frontend BlogPost model (src/types/content.ts) from a
 * mix of native WordPress fields and the ACF "Blog" field group
 * (blog_summary, blog_content, related_faqs, faq_question_N/faq_answer_N —
 * see docs/wordpress-acf-fields.md and docs/acf-gap-analysis.md).
 */
const BLOG_ENDPOINT = '/blogs';
const WORDS_PER_MINUTE = 200;
const INLINE_FAQ_COUNT = 4;

function postUrl(slug: string): string {
  return `/blog/${slug}/`;
}

function faqUrl(slug: string): string {
  return `/faq/${slug}/`;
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

/**
 * The four fixed `faq_question_N`/`faq_answer_N` ACF fields (1–4). Only
 * complete pairs are included — see docs/acf-gap-analysis.md for whether
 * these are actually used vs. the `related_faqs` relationship field below.
 */
function extractInlineFaq(acf: WPBlogACF | undefined): InlineFAQItem[] {
  if (!acf) return [];
  const items: InlineFAQItem[] = [];
  for (let i = 1; i <= INLINE_FAQ_COUNT; i++) {
    const question = nonEmpty(acf[`faq_question_${i}` as keyof WPBlogACF] as string | undefined);
    const answer = nonEmpty(acf[`faq_answer_${i}` as keyof WPBlogACF] as string | undefined);
    if (question && answer) items.push({ question, answer });
  }
  return items;
}

/**
 * Normalizes one embedded object from the `related_faqs` ACF relationship
 * field (return_format: object). The exact shape ACF returns for embedded
 * posts — in particular whether the FAQ's own `acf.answer`/`acf.short_answer`
 * are included — isn't confirmed against live data yet, so every field is
 * read defensively rather than assumed. Returns null for anything that
 * doesn't even have the bare minimum (id/slug/question) to be useful.
 */
function normalizeRelatedFaq(raw: unknown, categories: Category[]): FAQ | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const record = raw as Record<string, unknown>;

  const id = typeof record.id === 'number' ? record.id : null;
  const slug = typeof record.slug === 'string' ? record.slug : null;
  const titleField = record.title;
  const question =
    typeof titleField === 'string'
      ? titleField
      : typeof (titleField as { rendered?: string } | undefined)?.rendered === 'string'
        ? (titleField as { rendered: string }).rendered
        : null;
  if (id === null || slug === null || !question) return null;

  const acf = getAcf(record.acf as WPBlogACF | [] | undefined) as
    { answer?: string; short_answer?: string } | undefined;
  const contentField = record.content as { rendered?: string } | undefined;
  const answer = nonEmpty(acf?.answer) ?? nonEmpty(contentField?.rendered);
  const shortAnswer = nonEmpty(acf?.short_answer);
  const categoryIds = Array.isArray(record.categories) ? (record.categories as number[]) : [];
  const url = faqUrl(slug);

  return {
    id,
    slug,
    question,
    answer,
    shortAnswer,
    order: typeof record.menu_order === 'number' ? record.menu_order : 0,
    category: resolveCategories(categoryIds, categories)[0] ?? null,
    relatedPostSlugs: [],
    seo: normalizeSEO({
      fallbackTitle: question,
      fallbackDescription: answer ? stripHtml(answer) : question,
      path: url,
    }),
  };
}

function extractRelatedFaqs(acf: WPBlogACF | undefined, categories: Category[]): FAQ[] {
  const raw = acf?.related_faqs;
  if (!raw || !Array.isArray(raw)) return [];
  const faqs: FAQ[] = [];
  for (const item of raw) {
    const faq = normalizeRelatedFaq(item, categories);
    if (faq) faqs.push(faq);
  }
  return faqs;
}

function normalizePost(wp: WPBlogPost, categories: Category[], tags: Tag[]): BlogPost {
  const embeddedAuthor = wp._embedded?.author?.[0];
  const embeddedMedia = wp._embedded?.['wp:featuredmedia']?.[0];
  const title = wp.title.rendered;
  const acf = getAcf(wp.acf);

  // Real article content lives in the ACF blog_content/blog_summary fields —
  // native content/excerpt are empty for every sampled post (see
  // docs/acf-gap-analysis.md). Native fields are kept as a fallback in case
  // that changes for future posts.
  const content = nonEmpty(acf?.blog_content) ?? nonEmpty(wp.content?.rendered);
  const excerptSource = nonEmpty(acf?.blog_summary) ?? nonEmpty(wp.excerpt?.rendered) ?? '';
  const excerpt = stripHtml(excerptSource);

  const featuredImage = normalizeFeaturedImage(embeddedMedia, title);
  const url = postUrl(wp.slug);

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
    tags: resolveTags(wp.tags, tags),

    readingTime: estimateReadingTime(content),
    featured: false,
    editorNote: null,

    directAnswer: null,
    keyTakeaways: [],
    importantFacts: [],
    definitions: [],
    faq: extractInlineFaq(acf),
    relatedFAQs: extractRelatedFaqs(acf, categories),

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
function normalizePosts(items: WPBlogPost[], categories: Category[], tags: Tag[]): BlogPost[] {
  const posts: BlogPost[] = [];
  for (const item of items) {
    try {
      posts.push(normalizePost(item, categories, tags));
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
  const [categories, tags] = await Promise.all([getCategories(), getTags()]);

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
    items: normalizePosts(items, categories, tags),
    pagination: { page, perPage, total, totalPages },
  };
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const [wp, categories, tags] = await Promise.all([
    wpGetBySlug<WPBlogPost>(BLOG_ENDPOINT, slug, { _embed: true }),
    getCategories(),
    getTags(),
  ]);
  if (!wp) return null;

  try {
    return normalizePost(wp, categories, tags);
  } catch (error) {
    console.warn(`Failed to normalize blog post "${slug}":`, error);
    return null;
  }
}

export async function getRelatedPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
  if (!post.category) return [];

  const [categories, tags] = await Promise.all([getCategories(), getTags()]);
  const { items } = await wpGetCollection<WPBlogPost>(BLOG_ENDPOINT, {
    per_page: limit,
    _embed: true,
    categories: post.category.id,
    exclude: post.id,
    orderby: 'date',
    order: 'desc',
  });

  return normalizePosts(items, categories, tags);
}

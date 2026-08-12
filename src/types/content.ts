/**
 * Frontend content model — Phase 2.
 *
 * This is the source of truth for what the frontend needs. It is deliberately
 * NOT modeled after the current WordPress REST API response shape. Content
 * sources (mock data today, WordPress + ACF later) adapt INTO this model via
 * src/lib/content/* — components only ever import types from here.
 *
 * Fields with no WordPress-side equivalent yet (readingTime, featured,
 * editorNote, keyTakeaways, directAnswer, importantFacts, definitions, inline
 * faq, shortAnswer, relatedPostSlugs) are documented in
 * docs/wordpress-acf-fields.md as future ACF requirements.
 */

export interface ImageVariant {
  url: string;
  width: number;
  height: number;
}

export interface FeaturedImage {
  alt: string;
  full: ImageVariant;
  sizes: Record<string, ImageVariant>;
}

export interface Author {
  id: number;
  name: string;
  slug: string;
  /** e.g. "Recruitment Specialist" — editorial byline role, not a WordPress capability role. */
  role: string | null;
  bio: string;
  avatarUrl: string | null;
  /** Author archive/profile URL on this site. */
  url: string;
  /** External profile link (LinkedIn, etc.), shown on the author card. */
  socialUrl: string | null;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  count: number;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface SEOData {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string | null;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string | null;
}

/** A question/answer pair scoped to one article, distinct from the standalone FAQ post type. */
export interface InlineFAQItem {
  question: string;
  answer: string;
}

export interface Definition {
  term: string;
  definition: string;
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  /** Rendered HTML. Null only if a content source genuinely has none yet. */
  content: string | null;
  featuredImage: FeaturedImage | null;
  author: Author | null;
  publishedAt: string;
  updatedAt: string;
  category: Category | null;
  tags: Tag[];

  // Editorial
  /** Estimated reading time in minutes, or null if it can't be computed (e.g. no content). */
  readingTime: number | null;
  featured: boolean;
  /** Short editor's-note callout, distinct from the article body. */
  editorNote: string | null;

  // AEO
  /** A concise, standalone answer to the article's core question — shown as a "Quick Answer" block. */
  directAnswer: string | null;
  keyTakeaways: string[];
  importantFacts: string[];
  definitions: Definition[];
  /** Optional inline FAQ block authored directly on the article (question/answer pairs, no standalone FAQ entity). */
  faq: InlineFAQItem[];
  /** FAQ CPT entries explicitly linked to this article via WordPress's `related_faqs` relationship field — distinct from `faq` above. See docs/acf-gap-analysis.md. */
  relatedFAQs: FAQ[];

  url: string;
  seo: SEOData;
}

export interface FAQ {
  id: number;
  slug: string;
  question: string;
  /** Rendered HTML. Null only if a content source genuinely has none yet. */
  answer: string | null;
  /** Optional one-line summary, e.g. for search results or a condensed FAQ list view. */
  shortAnswer: string | null;
  order: number;
  category: Category | null;
  /** Slugs of related blog posts, for cross-linking. */
  relatedPostSlugs: string[];
  seo: SEOData;
}

export interface Pagination {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: Pagination;
}

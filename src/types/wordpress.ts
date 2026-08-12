/**
 * Raw WordPress REST API response shapes.
 *
 * These mirror exactly what `WORDPRESS_API_URL` returns and should never be used
 * directly in components — normalize them into `src/types/content.ts` models first
 * via `src/lib/wordpress/*`.
 *
 * Content model notes from the live site inspection (see README):
 * - Blog articles live in the custom `blog` post type (rest_base "blog"), NOT the
 *   native `post` type. The native `post` type holds unrelated News/press content
 *   and is out of scope for Phase 1.
 * - The `blog` and `faq` post types do not currently expose a `content` field via
 *   REST (missing 'editor' support in their registration). `content` is typed as
 *   optional everywhere it applies so the data layer keeps working once that's fixed.
 * - There is no dedicated FAQ taxonomy; `faq` shares the `category` taxonomy with `blog`.
 */

export interface WPRendered {
  rendered: string;
}

export interface WPProtectedRendered extends WPRendered {
  protected: boolean;
}

/** All in One SEO's REST field, present on posts/blog/faq once AIOSEO is active. */
export interface WPAIOSEOHeadJSON {
  title?: string;
  description?: string;
  canonical_url?: string;
  robots?: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;
  twitter_title?: string;
  twitter_description?: string;
  twitter_image?: string;
  schema?: Record<string, unknown>;
}

export interface WPImageSize {
  file: string;
  width: number;
  height: number;
  mime_type: string;
  source_url: string;
}

export interface WPMedia {
  id: number;
  alt_text: string;
  source_url: string;
  media_details?: {
    width?: number;
    height?: number;
    sizes?: Record<string, WPImageSize>;
  };
}

export interface WPAuthor {
  id: number;
  name: string;
  slug: string;
  description: string;
  link: string;
  avatar_urls?: Record<string, string>;
}

export interface WPTerm {
  id: number;
  name: string;
  slug: string;
  taxonomy: string;
  count?: number;
}

export interface WPEmbedded {
  author?: WPAuthor[];
  'wp:featuredmedia'?: WPMedia[];
  'wp:term'?: WPTerm[][];
}

interface WPEntityBase {
  id: number;
  date: string;
  modified: string;
  slug: string;
  status: string;
  link: string;
  title: WPRendered;
  author: number;
  featured_media: number;
  categories: number[];
  aioseo_head_json?: WPAIOSEOHeadJSON;
  _embedded?: WPEmbedded;
}

/** Native `post` type — News/press mentions. Reserved for a future content type, not built in Phase 1. */
export interface WPPost extends WPEntityBase {
  type: 'post';
  content: WPProtectedRendered;
  excerpt: WPProtectedRendered;
  tags: number[];
}

/** Custom `blog` post type — the actual PRD "Blog" content. */
export interface WPBlogPost extends WPEntityBase {
  type: 'blog';
  /** Missing from REST until 'editor' support is added to the post type registration. */
  content?: WPProtectedRendered;
  excerpt: WPProtectedRendered;
}

/** Custom `faq` post type. `content` doubles as the answer body. */
export interface WPFAQ {
  id: number;
  date: string;
  modified: string;
  slug: string;
  status: string;
  link: string;
  title: WPRendered;
  author: number;
  /** Missing from REST until 'editor' support is added to the post type registration. */
  content?: WPProtectedRendered;
  categories: number[];
  tags: number[];
  /** Missing from REST until 'page-attributes' support is added to the post type registration. */
  menu_order?: number;
  aioseo_head_json?: WPAIOSEOHeadJSON;
  _embedded?: WPEmbedded;
}

export interface WPCategory {
  id: number;
  name: string;
  slug: string;
  taxonomy: string;
  count: number;
  parent: number;
}

export interface WPTag {
  id: number;
  name: string;
  slug: string;
  count: number;
}

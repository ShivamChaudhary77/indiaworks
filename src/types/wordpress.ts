/**
 * Raw WordPress REST API response shapes.
 *
 * These mirror exactly what `WORDPRESS_API_URL` returns and should never be used
 * directly in components — normalize them into `src/types/content.ts` models first
 * via `src/lib/wordpress/*`.
 *
 * Content model notes from the live site inspection (see README and docs/acf-gap-analysis.md):
 * - Blog articles live in the custom `blog` post type (rest_base "blogs" as of Phase 3,
 *   was "blog" in Phase 1/2), NOT the native `post` type. The native `post` type holds
 *   unrelated News/press content and is out of scope.
 * - `blog` now has `editor`/`excerpt`/`page-attributes` REST support (Phase 3), but native
 *   `content`/`excerpt` are empty for all sampled posts — the real article text lives in
 *   the ACF `blog_content`/`blog_summary` fields instead.
 * - `faq` still lacks `editor` support — its answer lives in the ACF `answer` field, not
 *   native `content`. It also has 0 published entries as of this writing.
 * - There is no dedicated FAQ taxonomy; `faq` shares the `category` taxonomy with `blog`.
 * - ACF field groups ("Blog", "FAQs") must have "Show in REST API" enabled in WordPress
 *   for the `acf` fields below to actually populate — until then `acf` is `[]` on every post.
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

/**
 * The ACF "Blog" field group (see docs/acf-gap-analysis.md for the full audit).
 * `blog_content`/`blog_summary` are WYSIWYG fields — ACF returns their rendered HTML
 * as a plain string, or `''` when empty (not `null`).
 *
 * `related_faqs` is a Relationship field (return_format: object, min 3 / max 6) —
 * ACF embeds matching post objects directly rather than just IDs. The exact shape of
 * those embedded objects (whether they include the FAQ's own ACF `answer` field) isn't
 * yet confirmed against live data — typed loosely and handled defensively in the
 * normalizer until verified.
 *
 * `faq_question_N`/`faq_answer_N` (1–4) are the fixed inline FAQ fields — see the
 * "Fixed FAQ fields" section of docs/acf-gap-analysis.md for whether these are
 * actually used vs. `related_faqs`.
 */
export interface WPBlogACF {
  blog_summary?: string;
  blog_content?: string;
  related_faqs?: Record<string, unknown>[] | false | null;
  faq_question_1?: string;
  faq_answer_1?: string;
  faq_question_2?: string;
  faq_answer_2?: string;
  faq_question_3?: string;
  faq_answer_3?: string;
  faq_question_4?: string;
  faq_answer_4?: string;
}

/** The ACF "FAQs" field group. */
export interface WPFaqACF {
  short_answer?: string;
  answer?: string;
}

/** Custom `blog` post type — the actual PRD "Blog" content. */
export interface WPBlogPost extends WPEntityBase {
  type: 'blog';
  content: WPProtectedRendered;
  excerpt: WPProtectedRendered;
  tags: number[];
  menu_order?: number;
  /**
   * `[]` when the ACF field group's "Show in REST API" setting is off (the
   * current default state — see docs/acf-gap-analysis.md); an object once enabled.
   */
  acf?: WPBlogACF | [];
}

/** Custom `faq` post type. */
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
  /** See WPBlogPost.acf — same "Show in REST API" caveat applies. */
  acf?: WPFaqACF | [];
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

/**
 * The Homepage ACF field group (`acf-json/group_homepage_fields.json`), as returned on
 * the WordPress Page set as the site's front page (`WORDPRESS_HOME_ID`). Confirmed
 * against the live response — two empty-state quirks to handle defensively everywhere:
 * - ACF's Link field returns `''` (empty string) when unset, not `null` or an object
 *   with empty properties.
 * - ACF's Image field returns `''` or `null` when unset (both observed live), not `false`.
 *
 * Built with ACF Free-compatible fields only — every repeatable list is a fixed set of
 * numbered `item_N` slots (Group fields), not a true Repeater. See
 * docs/homepage-wordpress-integration.md and docs/homepage-acf-fields.md.
 *
 * Only sections with an existing Astro component are typed here (hero, trust_bar,
 * services, audience, process, featured_content, final_cta). The remaining ACF
 * sections (certification_strip, stats, partner_spotlight, why_us, testimonial,
 * press_mentions) have real content in WordPress but no matching Astro component yet —
 * intentionally out of scope for this integration, see docs/phase-4-content-mapping.md.
 */
export interface WPLinkValue {
  title: string;
  url: string;
  target: string;
}
/** Empty Link fields come back as `''`, not an object. */
export type WPLink = WPLinkValue | '';

export interface WPACFImage {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
}
/** Empty Image fields come back as `''` or `null` (both observed live). */
export type WPImageValue = WPACFImage | '' | null | false;

export interface WPCtaGroup {
  link: WPLink;
  style: string;
}

export interface WPHomepageTrustItem {
  label: string;
  icon: string;
}

export interface WPHomepageServiceItem {
  icon: string;
  title: string;
  description: string;
  cta: WPCtaGroup;
}

export interface WPHomepageAudienceItem {
  title: string;
  description: string;
  cta: WPCtaGroup;
}

export interface WPHomepageProcessItem {
  title: string;
  description: string;
}

export interface WPHomepageACF {
  hero: {
    eyebrow: string;
    heading: string;
    description: string;
    primary_cta: WPCtaGroup;
    secondary_cta: WPCtaGroup;
    image: WPImageValue;
  };
  trust_bar: {
    item_1: WPHomepageTrustItem;
    item_2: WPHomepageTrustItem;
    item_3: WPHomepageTrustItem;
    item_4: WPHomepageTrustItem;
  };
  services: {
    heading: string;
    description: string;
    item_1: WPHomepageServiceItem;
    item_2: WPHomepageServiceItem;
    item_3: WPHomepageServiceItem;
    item_4: WPHomepageServiceItem;
    item_5: WPHomepageServiceItem;
    item_6: WPHomepageServiceItem;
    view_all_link: WPLink;
  };
  audience: {
    heading: string;
    item_1: WPHomepageAudienceItem;
    item_2: WPHomepageAudienceItem;
  };
  process: {
    heading: string;
    item_1: WPHomepageProcessItem;
    item_2: WPHomepageProcessItem;
    item_3: WPHomepageProcessItem;
    item_4: WPHomepageProcessItem;
    item_5: WPHomepageProcessItem;
    item_6: WPHomepageProcessItem;
  };
  featured_content: {
    heading: string;
  };
  final_cta: {
    heading: string;
    description: string;
    cta: WPCtaGroup;
  };
}

/** The WordPress Page used as the homepage (`WORDPRESS_HOME_ID`). */
export interface WPHomepage {
  id: number;
  slug: string;
  status: string;
  title: WPRendered;
  acf?: WPHomepageACF | [];
}

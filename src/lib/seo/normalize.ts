import { siteConfig } from '../../config/site';
import type { WPAIOSEOHeadJSON } from '../../types/wordpress';
import type { SEOData } from '../../types/content';

export interface NormalizeSEOInput {
  /** AIOSEO's REST field, if present on the entity. */
  wpSeo?: WPAIOSEOHeadJSON;
  /** Used when AIOSEO has no title set for this entity. */
  fallbackTitle: string;
  /** Used when AIOSEO has no description set for this entity. */
  fallbackDescription: string;
  /** Astro-side path, e.g. "/blog/my-post/" — always used for canonical, never WP's own host. */
  path: string;
  /** Featured image URL, used as an OG/Twitter image fallback. */
  image?: string | null;
}

/**
 * Builds SEOData from AIOSEO's `aioseo_head_json` REST field (when present) with
 * graceful fallback to WordPress's native title/excerpt.
 *
 * Important: the canonical URL is always computed from `siteConfig.url` + `path`,
 * never taken from `wpSeo.canonical_url` — AIOSEO computes that against the
 * WordPress domain, which is not the public-facing site in this headless setup.
 */
export function normalizeSEO({
  wpSeo,
  fallbackTitle,
  fallbackDescription,
  path,
  image,
}: NormalizeSEOInput): SEOData {
  const title = wpSeo?.title || fallbackTitle;
  const description = wpSeo?.description || fallbackDescription;
  const canonicalUrl = `${siteConfig.url}${path}`;

  return {
    title,
    description,
    canonicalUrl,
    robots: wpSeo?.robots || 'index, follow',
    ogTitle: wpSeo?.og_title || title,
    ogDescription: wpSeo?.og_description || description,
    ogImage: wpSeo?.og_image || image || siteConfig.defaultOgImage,
    twitterTitle: wpSeo?.twitter_title || wpSeo?.og_title || title,
    twitterDescription: wpSeo?.twitter_description || wpSeo?.og_description || description,
    twitterImage: wpSeo?.twitter_image || wpSeo?.og_image || image || siteConfig.defaultOgImage,
  };
}

/** SEOData for pages with no WordPress-backed entity (e.g. static pages, FAQ index). */
export function defaultSEO(path: string, overrides: Partial<SEOData> = {}): SEOData {
  return {
    title: siteConfig.defaultTitle,
    description: siteConfig.defaultDescription,
    canonicalUrl: `${siteConfig.url}${path}`,
    robots: 'index, follow',
    ogTitle: siteConfig.defaultTitle,
    ogDescription: siteConfig.defaultDescription,
    ogImage: siteConfig.defaultOgImage,
    twitterTitle: siteConfig.defaultTitle,
    twitterDescription: siteConfig.defaultDescription,
    twitterImage: siteConfig.defaultOgImage,
    ...overrides,
  };
}

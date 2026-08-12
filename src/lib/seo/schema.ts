import { siteConfig } from '../../config/site';
import type { BlogPost } from '../../types/content';

/**
 * Structured-data builders. Each returns a schema.org node (without @context —
 * combine multiple nodes with `graph()` and render via `<StructuredData>`).
 * Only call these where the resulting schema accurately reflects visible page
 * content — never attach schema to content that isn't actually on the page.
 */

export function organizationSchema() {
  return {
    '@type': 'Organization',
    '@id': `${siteConfig.url}/#organization`,
    name: siteConfig.organization.name,
    url: siteConfig.organization.url,
    logo: {
      '@type': 'ImageObject',
      url: siteConfig.organization.logo,
    },
    ...(Object.keys(siteConfig.social).length > 0
      ? { sameAs: Object.values(siteConfig.social) }
      : {}),
  };
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${siteConfig.url}/#website`,
    url: siteConfig.url,
    name: siteConfig.name,
    publisher: { '@id': `${siteConfig.url}/#organization` },
    inLanguage: siteConfig.defaultLocale,
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function articleSchema(post: BlogPost) {
  return {
    '@type': 'Article',
    '@id': `${post.seo.canonicalUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    ...(post.featuredImage ? { image: post.featuredImage.full.url } : {}),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    inLanguage: siteConfig.defaultLocale,
    ...(post.author
      ? {
          author: {
            '@type': 'Person',
            name: post.author.name,
            url: post.author.url,
          },
        }
      : {}),
    publisher: { '@id': `${siteConfig.url}/#organization` },
    mainEntityOfPage: post.seo.canonicalUrl,
  };
}

/**
 * FAQPage schema. Per Google's guidelines, only attach this on pages where the
 * questions/answers are genuinely the primary visible content and eligibility
 * criteria are met — do not apply it to every FAQ accordion indiscriminately.
 * That decision belongs to the calling page, not this utility.
 */
export function faqPageSchema(faqs: { question: string; answer: string | null }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs
      .filter((faq) => faq.answer)
      .map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
  };
}

/** Combines multiple schema.org nodes into one JSON-LD graph document. */
export function graph(...nodes: Record<string, unknown>[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  };
}

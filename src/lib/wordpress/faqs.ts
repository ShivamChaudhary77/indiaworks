import { wpGetCollection, wpGetBySlug } from './client';
import { getCategories, resolveCategories } from './categories';
import { normalizeSEO } from '../seo/normalize';
import type { WPFAQ } from '../../types/wordpress';
import type { FAQ, Category } from '../../types/content';

const FAQ_ENDPOINT = '/faq';

function faqUrl(slug: string): string {
  return `/faq/${slug}/`;
}

function normalizeFAQ(wp: WPFAQ, categories: Category[]): FAQ {
  const question = wp.title.rendered;
  const answer = wp.content?.rendered ?? null;
  const url = faqUrl(wp.slug);

  return {
    id: wp.id,
    slug: wp.slug,
    question,
    answer,
    // No native or ACF field yet for a condensed answer — see
    // docs/wordpress-acf-fields.md.
    shortAnswer: null,
    // Falls back to 0 (stable, arbitrary) until 'page-attributes' support
    // exposes menu_order via REST — see src/types/wordpress.ts.
    order: wp.menu_order ?? 0,
    category: resolveCategories(wp.categories, categories)[0] ?? null,
    relatedPostSlugs: [],
    seo: normalizeSEO({
      wpSeo: wp.aioseo_head_json,
      fallbackTitle: question,
      fallbackDescription: answer ? answer.replace(/<[^>]+>/g, ' ').trim() : question,
      path: url,
    }),
  };
}

function normalizeFAQs(items: WPFAQ[], categories: Category[]): FAQ[] {
  const faqs: FAQ[] = [];
  for (const item of items) {
    try {
      faqs.push(normalizeFAQ(item, categories));
    } catch (error) {
      console.warn(`Skipping malformed FAQ (id ${item?.id}):`, error);
    }
  }
  return faqs;
}

export interface GetFAQsOptions {
  categorySlug?: string;
}

/** All FAQs, ordered per WordPress's menu_order (falls back to publish date order). */
export async function getFAQs(options: GetFAQsOptions = {}): Promise<FAQ[]> {
  const categories = await getCategories();

  let categoryId: number | undefined;
  if (options.categorySlug) {
    const match = categories.find((c) => c.slug === options.categorySlug);
    if (!match) return [];
    categoryId = match.id;
  }

  const { items } = await wpGetCollection<WPFAQ>(FAQ_ENDPOINT, {
    per_page: 100,
    categories: categoryId,
    // WordPress REST only accepts orderby=menu_order once the 'faq' post type
    // has 'page-attributes' support (currently missing — see src/types/wordpress.ts).
    // Falls back to publish-date order until that's added; normalizeFAQ still
    // reads wp.menu_order so ordering upgrades automatically once available.
    orderby: 'date',
    order: 'asc',
  });

  return normalizeFAQs(items, categories);
}

export async function getFAQBySlug(slug: string): Promise<FAQ | null> {
  const [wp, categories] = await Promise.all([
    wpGetBySlug<WPFAQ>(FAQ_ENDPOINT, slug),
    getCategories(),
  ]);
  if (!wp) return null;

  try {
    return normalizeFAQ(wp, categories);
  } catch (error) {
    console.warn(`Failed to normalize FAQ "${slug}":`, error);
    return null;
  }
}

/**
 * FAQ categories currently come from the shared `category` taxonomy (see
 * src/lib/wordpress/categories.ts) — there is no dedicated FAQ taxonomy yet.
 * This returns only the categories actually used by at least one FAQ.
 */
export async function getFAQCategories(): Promise<Category[]> {
  const faqs = await getFAQs();
  const seen = new Map<number, Category>();
  for (const faq of faqs) {
    if (faq.category) seen.set(faq.category.id, faq.category);
  }
  return Array.from(seen.values());
}

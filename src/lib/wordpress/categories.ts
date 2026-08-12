import { wpGet, wpGetCollection } from './client';
import type { WPCategory, WPTerm } from '../../types/wordpress';
import type { Category } from '../../types/content';

export function normalizeCategory(category: WPCategory | WPTerm): Category {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    count: 'count' in category && category.count !== undefined ? category.count : 0,
  };
}

/**
 * All categories in the shared `category` taxonomy.
 * Note: there is currently no dedicated FAQ taxonomy — `faq` reuses this same
 * taxonomy as `blog`. If FAQ topics diverge from blog topics, create a
 * `faq_category` taxonomy in WordPress rather than overloading this one.
 */
export async function getCategories(): Promise<Category[]> {
  const { items } = await wpGetCollection<WPCategory>('/categories', { per_page: 100 });
  return items.map(normalizeCategory);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const items = await wpGet<WPCategory[]>('/categories', { slug });
  return items[0] ? normalizeCategory(items[0]) : null;
}

/** Resolves category IDs (as returned on a post/faq) into normalized Category objects. */
export function resolveCategories(ids: number[], allCategories: Category[]): Category[] {
  const byId = new Map(allCategories.map((c) => [c.id, c]));
  return ids.map((id) => byId.get(id)).filter((c): c is Category => Boolean(c));
}

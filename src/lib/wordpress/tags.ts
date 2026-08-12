import { wpGetCollection } from './client';
import type { WPTag } from '../../types/wordpress';
import type { Tag } from '../../types/content';

export function normalizeTag(tag: WPTag): Tag {
  return { id: tag.id, name: tag.name, slug: tag.slug };
}

let tagsCache: Promise<Tag[]> | null = null;

/**
 * All tags in the `post_tag` taxonomy — now supported on `blog` as of Phase 3.
 * Memoized for the process lifetime — see the same note on `getCategories()`
 * in `./categories.ts`.
 */
export async function getTags(): Promise<Tag[]> {
  tagsCache ??= wpGetCollection<WPTag>('/tags', { per_page: 100 }).then(({ items }) =>
    items.map(normalizeTag),
  );
  return tagsCache;
}

/** Resolves tag IDs (as returned on a post) into normalized Tag objects. */
export function resolveTags(ids: number[], allTags: Tag[]): Tag[] {
  const byId = new Map(allTags.map((t) => [t.id, t]));
  return ids.map((id) => byId.get(id)).filter((t): t is Tag => Boolean(t));
}

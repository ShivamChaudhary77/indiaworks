import type { WPAuthor } from '../../types/wordpress';
import type { Author } from '../../types/content';

/**
 * Normalizes a WordPress author. Note: on the current WordPress install, author
 * display names are unset and fall back to the account email (e.g.
 * "shivam.kumar@oslohq.com") — a data-quality issue to fix in WordPress
 * (Users > Profile > Display name) before launch, since author identity
 * matters for AEO/GEO (E-E-A-T) signals. Not corrected here since it's
 * WordPress-side content data, not something the frontend should paper over.
 */
export function normalizeAuthor(author: WPAuthor | undefined | null): Author | null {
  if (!author) return null;

  return {
    id: author.id,
    name: author.name,
    slug: author.slug,
    // WordPress has no native "role" field for this — needs an ACF field
    // (see docs/wordpress-acf-fields.md) once editorial bylines are required.
    role: null,
    bio: author.description ?? '',
    url: author.link,
    avatarUrl: author.avatar_urls?.['96'] ?? null,
    // No native or ACF field yet for an external profile link.
    socialUrl: null,
  };
}

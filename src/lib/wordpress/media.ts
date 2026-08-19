import { wpGet } from './client';
import type { WPMedia, WPImageValue } from '../../types/wordpress';
import type { FeaturedImage, ImageVariant } from '../../types/content';

/**
 * Normalizes a WordPress media object into a FeaturedImage.
 * Falls back to the post title for alt text when WordPress has none set,
 * so images are never rendered without accessible alt text.
 */
export function normalizeFeaturedImage(
  media: WPMedia | undefined | null,
  fallbackAlt: string,
): FeaturedImage | null {
  if (!media || !media.source_url) return null;

  const sizes: Record<string, ImageVariant> = {};
  for (const [name, size] of Object.entries(media.media_details?.sizes ?? {})) {
    sizes[name] = { url: size.source_url, width: size.width, height: size.height };
  }

  const full: ImageVariant = {
    url: media.source_url,
    width: media.media_details?.width ?? 0,
    height: media.media_details?.height ?? 0,
  };

  return {
    alt: media.alt_text?.trim() || fallbackAlt,
    full,
    sizes,
  };
}

export interface ResolvedACFImage {
  url: string;
  alt: string;
  width: number;
  height: number;
}

/**
 * Resolves an ACF Image field to a usable shape regardless of its "Return
 * Format" setting in WordPress. Handles all 3 shapes observed live:
 *
 * - Image Array (`{url, alt, width, height}`) — used directly.
 * - Image ID (bare `number`) — fetched via `GET /media/{id}` (confirmed live
 *   on the Homepage Hero image, Phase 6A.1 — the field is configured as
 *   "Image ID" in WordPress, not "Image Array"). One extra request, only
 *   when this shape is actually encountered.
 * - Empty (`''`/`null`/`false`) — returns `null`.
 *
 * Returns `null` on any resolution failure (e.g. the attachment was
 * deleted) rather than throwing — callers apply their own fallback.
 */
export async function resolveWPImage(
  image: WPImageValue | undefined,
  fallbackAlt: string,
): Promise<ResolvedACFImage | null> {
  if (!image) return null;

  if (typeof image === 'number') {
    let media: WPMedia;
    try {
      media = await wpGet<WPMedia>(`/media/${image}`);
    } catch (error) {
      console.warn(`Failed to resolve ACF image attachment ID ${image}:`, error);
      return null;
    }
    if (!media.source_url) return null;
    return {
      url: media.source_url,
      alt: media.alt_text?.trim() || fallbackAlt,
      width: media.media_details?.width ?? 0,
      height: media.media_details?.height ?? 0,
    };
  }

  if (typeof image === 'object' && image.url) {
    return {
      url: image.url,
      alt: image.alt?.trim() || fallbackAlt,
      width: image.width ?? 0,
      height: image.height ?? 0,
    };
  }

  return null;
}

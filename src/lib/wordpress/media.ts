import type { WPMedia } from '../../types/wordpress';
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

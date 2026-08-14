import { WORDPRESS_HOME_ID } from 'astro:env/server';
import { wpGet } from './client';
import { getAcf, nonEmpty } from './acf';
import type {
  WPHomepage,
  WPHomepageACF,
  WPLink,
  WPImageValue,
  WPCtaGroup,
  WPHomepageServiceItem,
  WPHomepageAudienceItem,
  WPHomepageProcessItem,
} from '../../types/wordpress';
import type {
  Homepage,
  HomepageServices,
  HomepageAudience,
  HomepageProcess,
  HomepageFinalCta,
} from '../../types/homepage';
import type {
  CTA,
  HeroContent,
  TrustBarItem,
  ServiceItem,
  AudienceItem,
  ProcessStep,
} from '../../types/marketing';

/**
 * WordPress adapter for the homepage — fetches the WordPress Page set as the
 * site's front page (`WORDPRESS_HOME_ID`, currently 3779) and normalizes its
 * "Homepage" ACF field group (acf-json/group_homepage_fields.json) into the
 * typed `Homepage` model (src/types/homepage.ts). One request, no N+1.
 *
 * Only sections with an existing Astro component are normalized — see
 * docs/homepage-wordpress-integration.md for the full field mapping and
 * which ACF sections are intentionally not wired up yet.
 */

const VALID_CTA_STYLES = new Set<CTA['style']>(['primary', 'secondary', 'ghost']);
const VALID_ICONS = new Set<TrustBarItem['icon']>([
  'shield',
  'users',
  'briefcase',
  'compass',
  'check',
]);

function normalizeIcon(icon: string | undefined): TrustBarItem['icon'] {
  return VALID_ICONS.has(icon as TrustBarItem['icon']) ? (icon as TrustBarItem['icon']) : 'check';
}

function normalizeCtaStyle(style: string | undefined): CTA['style'] {
  return VALID_CTA_STYLES.has(style as CTA['style']) ? (style as CTA['style']) : 'primary';
}

/**
 * Builds a CTA from a raw Link field + style. Empty ACF Link fields come back
 * as `''`, not an object — handled here so no component ever sees that shape.
 * A CTA needs both a label and a URL to be usable; missing either means
 * "no CTA", not a broken one.
 */
function normalizeLinkAsCta(link: WPLink | undefined, style: CTA['style']): CTA | null {
  if (!link || typeof link !== 'object') return null;
  const label = nonEmpty(link.title);
  const url = nonEmpty(link.url);
  if (!label || !url) return null;
  return { label, url, target: link.target === '_blank' ? '_blank' : '_self', style };
}

function normalizeCta(raw: WPCtaGroup | undefined): CTA | null {
  if (!raw) return null;
  return normalizeLinkAsCta(raw.link, normalizeCtaStyle(raw.style));
}

const FALLBACK_HERO_IMAGE: HeroContent['image'] = {
  url: '/mock/hero-indiaworks.svg',
  alt: 'Illustration representing recruitment between India and Germany',
  width: 1200,
  height: 1000,
};

/**
 * ACF's Image field returns `''` or `null` when empty (both observed live).
 * `HeroContent.image` is required by the component, so an unset WordPress
 * image falls back to the existing local placeholder graphic rather than
 * inventing a URL or leaving the hero without an image entirely.
 */
function normalizeHeroImage(image: WPImageValue | undefined): HeroContent['image'] {
  if (image && typeof image === 'object' && nonEmpty(image.url)) {
    return {
      url: image.url,
      alt: nonEmpty(image.alt) ?? 'IndiaWorks',
      width: image.width ?? FALLBACK_HERO_IMAGE.width,
      height: image.height ?? FALLBACK_HERO_IMAGE.height,
    };
  }
  return FALLBACK_HERO_IMAGE;
}

function normalizeHero(acf: WPHomepageACF): HeroContent {
  const h = acf.hero;
  const primaryCta = normalizeCta(h.primary_cta) ?? {
    label: 'Get in touch',
    url: '/contact/',
    style: 'primary' as const,
  };
  return {
    eyebrow: nonEmpty(h.eyebrow) ?? undefined,
    heading: nonEmpty(h.heading) ?? 'IndiaWorks',
    description: nonEmpty(h.description) ?? '',
    primaryCta,
    secondaryCta: normalizeCta(h.secondary_cta) ?? undefined,
    image: normalizeHeroImage(h.image),
  };
}

function normalizeTrustBar(acf: WPHomepageACF): TrustBarItem[] {
  const slots = [
    acf.trust_bar.item_1,
    acf.trust_bar.item_2,
    acf.trust_bar.item_3,
    acf.trust_bar.item_4,
  ];
  const items: TrustBarItem[] = [];
  for (const slot of slots) {
    const label = nonEmpty(slot?.label);
    if (!label) continue; // empty slot — skip rather than render an empty trust item
    items.push({ label, icon: normalizeIcon(slot.icon) });
  }
  return items;
}

function normalizeServiceItem(item: WPHomepageServiceItem | undefined): ServiceItem | null {
  const title = nonEmpty(item?.title);
  const description = nonEmpty(item?.description);
  if (!title || !description) return null;
  return {
    icon: normalizeIcon(item?.icon),
    title,
    description,
    cta: normalizeCta(item?.cta) ?? undefined,
  };
}

function normalizeServices(acf: WPHomepageACF): HomepageServices {
  const s = acf.services;
  const items = [s.item_1, s.item_2, s.item_3, s.item_4, s.item_5, s.item_6]
    .map(normalizeServiceItem)
    .filter((item): item is ServiceItem => item !== null);
  return {
    heading: nonEmpty(s.heading) ?? 'How we help',
    description: nonEmpty(s.description),
    items,
    viewAllCta: normalizeLinkAsCta(s.view_all_link, 'ghost'),
  };
}

function normalizeAudienceItem(item: WPHomepageAudienceItem | undefined): AudienceItem | null {
  const title = nonEmpty(item?.title);
  const description = nonEmpty(item?.description);
  if (!title || !description) return null;
  return { title, description, cta: normalizeCta(item?.cta) ?? undefined };
}

function normalizeAudience(acf: WPHomepageACF): HomepageAudience {
  const a = acf.audience;
  const items = [a.item_1, a.item_2]
    .map(normalizeAudienceItem)
    .filter((item): item is AudienceItem => item !== null);
  return { heading: nonEmpty(a.heading) ?? 'Built for both sides of the hire', items };
}

function normalizeProcessStep(item: WPHomepageProcessItem | undefined): ProcessStep | null {
  const title = nonEmpty(item?.title);
  const description = nonEmpty(item?.description);
  if (!title || !description) return null;
  return { title, description };
}

function normalizeProcess(acf: WPHomepageACF): HomepageProcess {
  const p = acf.process;
  const steps = [p.item_1, p.item_2, p.item_3, p.item_4, p.item_5, p.item_6]
    .map(normalizeProcessStep)
    .filter((step): step is ProcessStep => step !== null);
  return { heading: nonEmpty(p.heading) ?? 'How it works', steps };
}

function normalizeFinalCta(acf: WPHomepageACF): HomepageFinalCta {
  const f = acf.final_cta;
  const cta = normalizeCta(f.cta) ?? {
    label: 'Get in touch',
    url: '/contact/',
    style: 'primary' as const,
  };
  return {
    heading: nonEmpty(f.heading) ?? 'Ready to get started?',
    description: nonEmpty(f.description),
    cta,
  };
}

/**
 * Fetches and normalizes the WordPress homepage. Returns `null` on any
 * failure (API unreachable, page not found, no ACF data, malformed
 * response) rather than throwing — `src/pages/index.astro` falls back to
 * local mock data when this happens, logged via `console.warn` so failures
 * are visible in build/dev output rather than silent.
 */
export async function getHomepage(): Promise<Homepage | null> {
  let page: WPHomepage;
  try {
    page = await wpGet<WPHomepage>(`/pages/${WORDPRESS_HOME_ID}`);
  } catch (error) {
    console.warn(`Failed to fetch WordPress homepage (Page ID ${WORDPRESS_HOME_ID}):`, error);
    return null;
  }

  const acf = getAcf(page.acf);
  if (!acf) {
    console.warn(`WordPress homepage (Page ID ${WORDPRESS_HOME_ID}) has no ACF data.`);
    return null;
  }

  try {
    return {
      hero: normalizeHero(acf),
      trustBar: normalizeTrustBar(acf),
      services: normalizeServices(acf),
      audience: normalizeAudience(acf),
      process: normalizeProcess(acf),
      featuredContentHeading: nonEmpty(acf.featured_content?.heading) ?? 'Latest insights',
      finalCta: normalizeFinalCta(acf),
    };
  } catch (error) {
    console.warn(`Failed to normalize WordPress homepage (Page ID ${WORDPRESS_HOME_ID}):`, error);
    return null;
  }
}

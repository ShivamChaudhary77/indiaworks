import { WORDPRESS_HOME_ID } from 'astro:env/server';
import { wpGet } from './client';
import { getAcf, nonEmpty } from './acf';
import { resolveWPImage } from './media';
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
  HomepageCertificationStrip,
  HomepagePartnerSpotlight,
  HomepagePressMentions,
} from '../../types/homepage';
import type {
  CTA,
  HeroContent,
  TrustBarItem,
  ServiceItem,
  AudienceItem,
  ProcessStep,
  StatItem,
} from '../../types/marketing';
import type { TitledCardListContent, TestimonialContent } from '../../types/pages';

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
 * ACF's Image field returns `''`/`null`/`false` when empty (all observed
 * live), a full `{url,alt,width,height}` object when its Return Format is
 * "Image Array", or a bare attachment ID when its Return Format is "Image
 * ID" (confirmed live on the Homepage Hero image, Phase 6A.1 — see
 * `resolveWPImage` in `src/lib/wordpress/media.ts`, which fetches
 * `/media/{id}` for that last case). An unset image, or a resolution
 * failure, falls back to the existing local placeholder graphic rather than
 * inventing a URL or leaving the hero without an image entirely.
 */
async function normalizeHeroImage(image: WPImageValue | undefined): Promise<HeroContent['image']> {
  const resolved = await resolveWPImage(image, 'IndiaWorks');
  if (!resolved) return FALLBACK_HERO_IMAGE;
  return {
    url: resolved.url,
    alt: resolved.alt,
    width: resolved.width || FALLBACK_HERO_IMAGE.width,
    height: resolved.height || FALLBACK_HERO_IMAGE.height,
  };
}

async function normalizeHero(acf: WPHomepageACF): Promise<HeroContent> {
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
    image: await normalizeHeroImage(h.image),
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

/** Phase 6A.1 — sections with real ACF data that had no Astro component until now (docs/homepage-structure-audit.md). */
async function normalizeCertificationStrip(
  acf: WPHomepageACF,
): Promise<HomepageCertificationStrip | null> {
  const c = acf.certification_strip;
  const text = nonEmpty(c?.text);
  if (!text) return null;
  const logo = await resolveWPImage(c.logo, text);
  return { text, logoUrl: logo?.url ?? null };
}

function normalizeStats(acf: WPHomepageACF): StatItem[] {
  const s = acf.stats;
  const items: StatItem[] = [];
  for (const item of [s?.item_1, s?.item_2]) {
    const value = nonEmpty(item?.value);
    const label = nonEmpty(item?.label);
    if (value && label) items.push({ value, label });
  }
  return items;
}

async function normalizePartnerSpotlight(
  acf: WPHomepageACF,
): Promise<HomepagePartnerSpotlight | null> {
  const p = acf.partner_spotlight;
  const heading = nonEmpty(p?.heading);
  if (!heading) return null;
  const items = [p.item_1, p.item_2, p.item_3]
    .map((item) => nonEmpty(item?.text))
    .filter((text): text is string => !!text);
  const image = await resolveWPImage(p.image, heading);
  return {
    eyebrow: nonEmpty(p.eyebrow),
    heading,
    description: nonEmpty(p.description),
    items,
    cta: normalizeCta(p.cta),
    imageUrl: image?.url ?? null,
  };
}

function normalizeWhyUs(acf: WPHomepageACF): TitledCardListContent | null {
  const w = acf.why_us;
  const heading = nonEmpty(w?.heading);
  if (!heading) return null;
  const items = [w.item_1, w.item_2, w.item_3]
    .map(normalizeProcessStep) // same {title, description} shape
    .filter((item): item is ProcessStep => item !== null);
  return {
    eyebrow: nonEmpty(w.eyebrow),
    heading,
    items,
    cta: normalizeCta(w.cta),
  };
}

function normalizeTestimonial(acf: WPHomepageACF): TestimonialContent | null {
  const t = acf.testimonial;
  const quote = nonEmpty(t?.quote);
  const name = nonEmpty(t?.author_name);
  if (!quote || !name) return null;
  return { quote, name, role: nonEmpty(t.author_role) ?? '', company: '' };
}

async function normalizePressMentions(acf: WPHomepageACF): Promise<HomepagePressMentions | null> {
  const p = acf.press_mentions;
  const heading = nonEmpty(p?.heading);
  if (!heading) return null;
  const items = [];
  for (const item of [p.item_1, p.item_2, p.item_3, p.item_4, p.item_5]) {
    const name = nonEmpty(item?.name);
    if (!name) continue;
    const logo = await resolveWPImage(item.logo, name);
    items.push({ name, logoUrl: logo?.url ?? null });
  }
  return { heading, items };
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
    const [hero, certificationStrip, partnerSpotlight, pressMentions] = await Promise.all([
      normalizeHero(acf),
      normalizeCertificationStrip(acf),
      normalizePartnerSpotlight(acf),
      normalizePressMentions(acf),
    ]);
    return {
      hero,
      certificationStrip,
      stats: normalizeStats(acf),
      trustBar: normalizeTrustBar(acf),
      services: normalizeServices(acf),
      partnerSpotlight,
      whyUs: normalizeWhyUs(acf),
      audience: normalizeAudience(acf),
      process: normalizeProcess(acf),
      testimonial: normalizeTestimonial(acf),
      pressMentions,
      featuredContentHeading: nonEmpty(acf.featured_content?.heading) ?? 'Latest insights',
      finalCta: normalizeFinalCta(acf),
    };
  } catch (error) {
    console.warn(`Failed to normalize WordPress homepage (Page ID ${WORDPRESS_HOME_ID}):`, error);
    return null;
  }
}

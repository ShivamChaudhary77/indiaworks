import { wpGet } from './client';
import { getAcf, nonEmpty } from './acf';
import { batch1Pages, batch2Pages, batch3Pages, batch4Pages } from '../../config/pages';
import type { WPBatchPage } from '../../types/wordpress';
import type { CTA } from '../../types/marketing';
import type {
  PageHeroContent,
  FinalCtaContent,
  TitledCardListContent,
  TitledItem,
  TextListContent,
  IntroSectionContent,
  LinkCardGridContent,
  LinkCardItem,
  ProcessStepsDetailedContent,
  ProcessStepDetailed,
  TestimonialContent,
  WhyIndiaWorksPage,
  ForCompaniesPage,
  ServicesPage,
  ProcessPage,
  SkilledWorkersPage,
  ApprenticesPage,
  BranchenPage,
  IndustryDetailPage,
  Person,
  PersonGridContent,
  LocationItem,
  TeamLocationsPage,
  PressListItem,
  ContactDetailsRow,
  PressPage,
  JobListItem,
  JobsPage,
  ContactPage,
  AboutUsPage,
} from '../../types/pages';

/**
 * Adapter for Phase 5A Batch 1 pages. Reads the live WordPress ACF response
 * defensively — see docs/phase-5a-batch-1.md for the full root-cause writeup.
 *
 * SHORT VERSION: all 17 Phase 4D ACF field groups are still attached to every
 * WordPress Page (their location rules were never restricted to their own
 * page, the manual step documented in docs/phase-4d-acf-pages.md §5/§9).
 * Several field groups reuse the same top-level field NAME (e.g. every one of
 * these 6 pages has a "hero" field) — WordPress can only resolve one winning
 * definition per name, so the plain name-keyed value is unreliable: it may be
 * null, or worse, silently be a DIFFERENT page's content. The ACTUAL saved
 * value for a page's own field is still reachable via the full, globally
 * unique ACF field KEY (e.g. `field_proc_hero_heading` for the Process
 * page's own Hero) wherever it was actually saved. `pick()` below always
 * prefers the page's own prefixed key and only falls back to the ambiguous
 * plain name — so this adapter keeps working with zero code changes once the
 * location rules are fixed on the WordPress side.
 *
 * Two sections (Hero, Final CTA) are universally shared by nearly all 17
 * groups and were found to have NO retrievable per-page value at all for 5
 * of the 6 pages — not hidden behind noise, genuinely never saved (see
 * docs/phase-5a-batch-1.md "Issues"). Those get an explicit real-data-only
 * fallback (the WordPress page's own title for Hero; `null`, section omitted,
 * for Final CTA) rather than fabricated copy.
 */

type Raw = Record<string, unknown> | undefined;

function asObj(v: unknown): Record<string, unknown> | undefined {
  return v && typeof v === 'object' && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : undefined;
}

/** Prefers the page's own ACF-field-key-prefixed value; falls back to the ambiguous plain name. */
function pick(raw: Raw, prefixedKey: string, plainKey: string): unknown {
  const prefixed = raw?.[prefixedKey];
  if (prefixed !== undefined && prefixed !== null && prefixed !== '') return prefixed;
  return raw?.[plainKey];
}

function pickStr(raw: Raw, prefixedKey: string, plainKey: string): string {
  return nonEmpty(pick(raw, prefixedKey, plainKey) as string | undefined) ?? '';
}

function pickStrOrNull(raw: Raw, prefixedKey: string, plainKey: string): string | null {
  return nonEmpty(pick(raw, prefixedKey, plainKey) as string | undefined);
}

const VALID_STYLES = new Set<CTA['style']>(['primary', 'secondary', 'ghost']);

/** Reads a Link+Style CTA group, given the group's own prefixed key base (e.g. "field_proc_hero_cta"). */
function pickCta(raw: Raw, prefixedGroupKey: string, plainGroupKey = 'cta'): CTA | null {
  const group = asObj(pick(raw, prefixedGroupKey, plainGroupKey));
  if (!group) return null;
  const link = asObj(pick(group, `${prefixedGroupKey}_link`, 'link'));
  if (!link) return null;
  const label = nonEmpty(link.title as string | undefined);
  const url = nonEmpty(link.url as string | undefined);
  if (!label || !url) return null;
  const style = pick(group, `${prefixedGroupKey}_style`, 'style') as string | undefined;
  return {
    label,
    url,
    target: link.target === '_blank' ? '_blank' : '_self',
    style: VALID_STYLES.has(style as CTA['style']) ? (style as CTA['style']) : 'primary',
  };
}

async function fetchPage(id: number): Promise<WPBatchPage | null> {
  try {
    return await wpGet<WPBatchPage>(`/pages/${id}`);
  } catch (error) {
    console.warn(`Failed to fetch WordPress page ${id}:`, error);
    return null;
  }
}

/**
 * Hero has no per-page fallback content of its own (see file header) — falls
 * back to the page's real WordPress title, never a fabricated heading.
 */
function normalizeHero(
  acf: Raw,
  prefix: string,
  fallbackTitle: string,
  subheadingPlainKey = 'subheading',
  descriptionPlainKey = 'description',
): PageHeroContent {
  const h = asObj(acf?.hero);
  const base = `field_${prefix}_hero`;
  const heading = pickStr(h, `${base}_heading`, 'heading');
  if (!heading) {
    return { heading: fallbackTitle, subheading: null, description: '', cta: null };
  }
  return {
    heading,
    subheading: pickStrOrNull(h, `${base}_${subheadingPlainKey}`, subheadingPlainKey),
    description: pickStr(h, `${base}_${descriptionPlainKey}`, descriptionPlainKey),
    cta: pickCta(h, `${base}_cta`),
  };
}

/** Final CTA — omitted (null) rather than shown with fabricated copy when genuinely absent. */
function normalizeFinalCta(acf: Raw, prefix: string): FinalCtaContent | null {
  const f = asObj(acf?.final_cta);
  const base = `field_${prefix}_fc`;
  const heading = pickStr(f, `${base}_heading`, 'heading');
  const cta = pickCta(f, `${base}_cta`);
  if (!heading || !cta) return null;
  return {
    heading,
    subheading: pickStrOrNull(f, `${base}_subheading`, 'subheading'),
    description: pickStrOrNull(f, `${base}_description`, 'description'),
    cta,
  };
}

/** heading + N title/description items (+ optional intro, optional CTA). */
function normalizeTitledCardList(
  section: Raw,
  base: string,
  count: number,
  opts: { introKey?: string; hasCta?: boolean; fallbackHeading?: string } = {},
): TitledCardListContent {
  const heading = pickStr(section, `${base}_heading`, 'heading') || opts.fallbackHeading || '';
  const intro = opts.introKey
    ? pickStrOrNull(section, `${base}_${opts.introKey}`, opts.introKey)
    : undefined;
  const items: TitledItem[] = [];
  for (let i = 1; i <= count; i++) {
    const itemKey = `${base}_item_${i}`;
    const item = asObj(pick(section, itemKey, `item_${i}`));
    const title = pickStrOrNull(item, `${itemKey}_title`, 'title');
    const description = pickStrOrNull(item, `${itemKey}_description`, 'description');
    if (title && description) items.push({ title, description });
  }
  const cta = opts.hasCta ? pickCta(section, `${base}_cta`) : undefined;
  return { heading, intro, items, cta };
}

/** heading + N flat text-bullet items (+ optional CTA). */
function normalizeTextList(
  section: Raw,
  base: string,
  count: number,
  hasCta = false,
): TextListContent {
  const heading = pickStr(section, `${base}_heading`, 'heading');
  const items: string[] = [];
  for (let i = 1; i <= count; i++) {
    const itemKey = `${base}_item_${i}`;
    const item = asObj(pick(section, itemKey, `item_${i}`));
    const text = pickStrOrNull(item, `${itemKey}_text`, 'text');
    if (text) items.push(text);
  }
  const cta = hasCta ? pickCta(section, `${base}_cta`) : undefined;
  return { heading, items, cta };
}

/** heading + description (+ optional single link) — the simplest recurring shape. */
function normalizeIntroSection(
  section: Raw,
  base: string,
  opts: { linkKey?: string } = {},
): IntroSectionContent | null {
  const heading = pickStr(section, `${base}_heading`, 'heading');
  if (!heading) return null;
  const description = pickStrOrNull(section, `${base}_description`, 'description');
  let link: CTA | null | undefined;
  if (opts.linkKey) {
    const raw = asObj(section);
    const linkVal = asObj(pick(raw, `${base}_${opts.linkKey}`, opts.linkKey));
    if (linkVal) {
      const label = nonEmpty(linkVal.title as string | undefined);
      const url = nonEmpty(linkVal.url as string | undefined);
      link =
        label && url
          ? { label, url, target: linkVal.target === '_blank' ? '_blank' : '_self', style: 'ghost' }
          : null;
    }
  }
  return { heading, description, link };
}

// ---------------------------------------------------------------------------
// 1. Why IndiaWorks — /warum-indiaworks/
// ---------------------------------------------------------------------------
export async function getWhyIndiaWorksPage(): Promise<WhyIndiaWorksPage | null> {
  const page = await fetchPage(batch1Pages.warumIndiaworks.id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? 'Why IndiaWorks';
  const prefix = 'why';

  return {
    hero: normalizeHero(acf, prefix, title),
    reasons: normalizeTitledCardList(asObj(acf?.reasons), `field_${prefix}_reasons`, 4, {
      hasCta: true,
    }),
    sustainable: normalizeTitledCardList(
      asObj(acf?.sustainable),
      `field_${prefix}_sustainable`,
      3,
      {
        introKey: 'intro',
      },
    ),
    successFactors: normalizeTitledCardList(asObj(acf?.success_factors), `field_${prefix}_sf`, 3),
    finalCta: normalizeFinalCta(acf, prefix),
  };
}

// ---------------------------------------------------------------------------
// 2. For Companies (overview) — /fuer-unternehmen/
// ---------------------------------------------------------------------------
export async function getForCompaniesPage(): Promise<ForCompaniesPage | null> {
  const page = await fetchPage(batch1Pages.fuerUnternehmen.id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? 'Für Unternehmen';
  const prefix = 'fc';

  const socialProof = asObj(acf?.social_proof);
  const socialProofHeading = pickStrOrNull(socialProof, `field_${prefix}_sp_heading`, 'heading');

  const solutions = asObj(acf?.solutions);
  const solutionsBase = `field_${prefix}_sol`;
  const solutionItems: LinkCardItem[] = [];
  for (let i = 1; i <= 4; i++) {
    const itemKey = `${solutionsBase}_item_${i}`;
    const item = asObj(pick(solutions, itemKey, `item_${i}`));
    const linkTitle = pickStr(item, `${itemKey}_title`, 'title');
    const description = pickStr(item, `${itemKey}_description`, 'description');
    const linkRaw = asObj(pick(item, `${itemKey}_link`, 'link'));
    const label = nonEmpty(linkRaw?.title as string | undefined);
    const url = nonEmpty(linkRaw?.url as string | undefined);
    if (linkTitle && description && label && url) {
      solutionItems.push({
        title: linkTitle,
        description,
        link: {
          label,
          url,
          target: linkRaw?.target === '_blank' ? '_blank' : '_self',
          style: 'ghost',
        },
      });
    }
  }

  const testimonialsRaw = asObj(acf?.testimonials);
  const testiBase = `field_${prefix}_testi`;
  const testimonials: TestimonialContent[] = [];
  for (let i = 1; i <= 3; i++) {
    const itemKey = `${testiBase}_item_${i}`;
    const item = asObj(pick(testimonialsRaw, itemKey, `item_${i}`));
    const quote = pickStr(item, `${itemKey}_quote`, 'quote');
    const name = pickStr(item, `${itemKey}_name`, 'name');
    const role = pickStr(item, `${itemKey}_role`, 'role');
    const company = pickStr(item, `${itemKey}_company`, 'company');
    if (quote && name) testimonials.push({ quote, name, role, company });
  }

  return {
    hero: normalizeHero(acf, prefix, title),
    socialProofHeading,
    benefits: normalizeTitledCardList(asObj(acf?.benefits), `field_${prefix}_benefits`, 5, {
      hasCta: true,
    }),
    solutions: {
      heading1: pickStr(solutions, `${solutionsBase}_heading1`, 'heading_1'),
      heading2: pickStr(solutions, `${solutionsBase}_heading2`, 'heading_2'),
      items: solutionItems,
    } as LinkCardGridContent,
    industriesTeaser: normalizeIntroSection(
      asObj(acf?.industries_teaser),
      `field_${prefix}_it`,
    ) ?? {
      heading: '',
      description: null,
    },
    testimonials,
    finalCta: normalizeFinalCta(acf, prefix),
  };
}

// ---------------------------------------------------------------------------
// 3. Services — /fuer-unternehmen/leistungen/
// ---------------------------------------------------------------------------
export async function getServicesPage(): Promise<ServicesPage | null> {
  const page = await fetchPage(batch1Pages.leistungen.id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? 'Leistungen';
  const prefix = 'svc';

  return {
    hero: normalizeHero(acf, prefix, title),
    advantages: normalizeTextList(asObj(acf?.advantages), `field_${prefix}_adv`, 3, true),
    services: normalizeTitledCardList(asObj(acf?.services), `field_${prefix}_svc`, 4),
    finalCta: normalizeFinalCta(acf, prefix),
  };
}

// ---------------------------------------------------------------------------
// 4. Process — /fuer-unternehmen/prozess/
// ---------------------------------------------------------------------------
export async function getProcessPage(): Promise<ProcessPage | null> {
  const page = await fetchPage(batch1Pages.prozess.id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? 'Prozess';
  const prefix = 'proc';

  const processRaw = asObj(acf?.process);
  const procBase = `field_${prefix}_proc`;
  const steps: ProcessStepDetailed[] = [];
  for (let i = 1; i <= 6; i++) {
    const itemKey = `field_${prefix}_step_item_${i}`;
    const item = asObj(pick(processRaw, itemKey, `item_${i}`));
    const stepTitle = pickStr(item, `${itemKey}_title`, 'title');
    const bullets = [1, 2, 3]
      .map((n) => pickStrOrNull(item, `${itemKey}_bullet_${n}`, `bullet_${n}`))
      .filter((b): b is string => !!b);
    if (stepTitle) steps.push({ title: stepTitle, bullets });
  }

  return {
    hero: normalizeHero(acf, prefix, title),
    process: {
      heading: pickStr(processRaw, `${procBase}_heading`, 'heading'),
      intro: pickStrOrNull(processRaw, `${procBase}_intro`, 'intro'),
      steps,
    } as ProcessStepsDetailedContent,
    whyUs: normalizeTextList(asObj(acf?.why_us), `field_${prefix}_why`, 3, true),
    finalCta: normalizeFinalCta(acf, prefix),
  };
}

// ---------------------------------------------------------------------------
// 5. Skilled Workers — /fuer-unternehmen/fachkraefte/
// ---------------------------------------------------------------------------
export async function getSkilledWorkersPage(): Promise<SkilledWorkersPage | null> {
  const page = await fetchPage(batch1Pages.fachkraefte.id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? 'Fachkräfte';
  const prefix = 'sw';

  const testimonialRaw = asObj(acf?.testimonial);
  const quote = pickStr(testimonialRaw, 'quote', 'quote');
  const name = pickStr(testimonialRaw, 'name', 'name');

  return {
    hero: normalizeHero(acf, prefix, title),
    whyIndia: normalizeTitledCardList(asObj(acf?.why_india), `field_${prefix}_wi`, 6, {
      hasCta: true,
    }),
    sectors: normalizeIntroSection(asObj(acf?.sectors), `field_${prefix}_sec`) ?? {
      heading: '',
      description: null,
    },
    testimonial:
      quote && name
        ? {
            quote,
            name,
            role: pickStr(testimonialRaw, 'role', 'role'),
            company: pickStr(testimonialRaw, 'employer', 'employer'),
          }
        : null,
    finalCta: normalizeFinalCta(acf, prefix),
  };
}

// ---------------------------------------------------------------------------
// 6. Apprentices — /fuer-unternehmen/azubis/
// ---------------------------------------------------------------------------
export async function getApprenticesPage(): Promise<ApprenticesPage | null> {
  const page = await fetchPage(batch1Pages.azubis.id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? 'Azubis';
  const prefix = 'azu';

  const whyIndiaRaw = asObj(acf?.why_india);
  const whyIndiaList = normalizeTextList(whyIndiaRaw, `field_${prefix}_wi`, 5);

  const miniProcessRaw = asObj(acf?.mini_process);
  const mpBase = `field_${prefix}_mp`;
  const miniProcess = normalizeTitledCardList(miniProcessRaw, mpBase, 4, {
    introKey: 'subheading',
  });

  return {
    hero: normalizeHero(acf, prefix, title),
    whyIndia: whyIndiaList.heading || whyIndiaList.items.length ? whyIndiaList : null,
    videoFeature: normalizeIntroSection(asObj(acf?.video_feature), `field_${prefix}_vf`, {
      linkKey: 'video_url',
    }),
    sectors: normalizeIntroSection(asObj(acf?.sectors), `field_${prefix}_sec`),
    caseStudy: normalizeIntroSection(asObj(acf?.case_study), `field_${prefix}_cs`, {
      linkKey: 'link',
    }),
    miniProcess,
    finalCta: normalizeFinalCta(acf, prefix),
  };
}

// ---------------------------------------------------------------------------
// Batch 2 — Industries overview + 4 industry detail pages
//
// Live API re-verified before implementation (docs/phase-5b-batch-2.md §2) —
// the ACF location-rule fix from Phase 5A.1 confirmed working for these 5
// pages: each returns only its own group's fields, no cross-page bleed. The
// same `pick()`-based reader is kept regardless (harmless, self-defending —
// see the Batch 1 header comment above), it just always finds the value via
// the plain name now since there's no more competing definition.
// ---------------------------------------------------------------------------

export async function getBranchenPage(): Promise<BranchenPage | null> {
  const page = await fetchPage(batch2Pages.branchen.id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? 'Branchen';
  const prefix = 'iov';

  const industriesRaw = asObj(acf?.industries);
  const indBase = `field_${prefix}_ind`;
  const industryItems: LinkCardItem[] = [];
  for (let i = 1; i <= 4; i++) {
    const itemKey = `${indBase}_item_${i}`;
    const item = asObj(pick(industriesRaw, itemKey, `item_${i}`));
    const itemTitle = pickStr(item, `${itemKey}_title`, 'title');
    const description = pickStr(item, `${itemKey}_description`, 'description');
    const linkRaw = asObj(pick(item, `${itemKey}_link`, 'link'));
    const label = nonEmpty(linkRaw?.title as string | undefined);
    const url = nonEmpty(linkRaw?.url as string | undefined);
    if (itemTitle && description && label && url) {
      industryItems.push({
        title: itemTitle,
        description,
        link: {
          label,
          url,
          target: linkRaw?.target === '_blank' ? '_blank' : '_self',
          style: 'ghost',
        },
      });
    }
  }

  return {
    hero: normalizeHero(acf, prefix, title),
    industries: {
      heading2: pickStr(industriesRaw, `${indBase}_heading`, 'heading'),
      items: industryItems,
    } as LinkCardGridContent,
    whyUs: normalizeTextList(asObj(acf?.why_us), `field_${prefix}_why`, 4, true),
    finalCta: normalizeFinalCta(acf, prefix),
  };
}

/**
 * Shared fetcher for all 4 industry detail pages — confirmed structurally
 * identical live (docs/phase-5b-batch-2.md §6), so one function serves all 4
 * rather than 4 near-duplicate ones. `prefix` is each group's own ACF field
 * key prefix (ihc/ihg/itl/ist).
 */
async function fetchIndustryDetailPage(
  id: number,
  prefix: string,
  fallbackTitle: string,
): Promise<IndustryDetailPage | null> {
  const page = await fetchPage(id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? fallbackTitle;

  const testimonialsRaw = asObj(acf?.testimonials);
  const testiBase = `field_${prefix}_testi`;
  const testimonials: TestimonialContent[] = [];
  for (let i = 1; i <= 4; i++) {
    const itemKey = `${testiBase}_item_${i}`;
    const item = asObj(pick(testimonialsRaw, itemKey, `item_${i}`));
    const quote = pickStr(item, `${itemKey}_quote`, 'quote');
    const name = pickStr(item, `${itemKey}_name`, 'name');
    const role = pickStr(item, `${itemKey}_role`, 'role');
    const employer = pickStr(item, `${itemKey}_employer`, 'employer');
    if (quote && name) testimonials.push({ quote, name, role, company: employer });
  }

  return {
    hero: normalizeHero(acf, prefix, title, 'tagline'),
    roles: normalizeTitledCardList(asObj(acf?.roles), `field_${prefix}_roles`, 4, {
      introKey: 'intro',
      hasCta: true,
    }),
    process: normalizeTitledCardList(asObj(acf?.process), `field_${prefix}_proc`, 4, {
      introKey: 'subheading',
      hasCta: true,
    }),
    testimonials,
    finalCta: normalizeFinalCta(acf, prefix),
  };
}

export function getGesundheitswesenPage(): Promise<IndustryDetailPage | null> {
  return fetchIndustryDetailPage(batch2Pages.gesundheitswesen.id, 'ihc', 'Gesundheitswesen');
}

export function getGastgewerbePage(): Promise<IndustryDetailPage | null> {
  return fetchIndustryDetailPage(batch2Pages.gastgewerbe.id, 'ihg', 'Gastgewerbe');
}

export function getVerkehrLogistikPage(): Promise<IndustryDetailPage | null> {
  return fetchIndustryDetailPage(batch2Pages.verkehrLogistik.id, 'itl', 'Verkehr & Logistik');
}

export function getHandwerkPage(): Promise<IndustryDetailPage | null> {
  return fetchIndustryDetailPage(batch2Pages.handwerk.id, 'ist', 'Handwerk');
}

// ---------------------------------------------------------------------------
// Batch 3 — Team & Locations, Press, Jobs, Contact
//
// Live API re-verified before implementation (docs/phase-5c-batch-3.md §2).
// Team & Locations and Press are correctly scoped (own group only, no
// collision). Jobs and Contact are NOT — both groups are still attached to
// each other's page, and because both define a field named "hero", Jobs'
// Hero wins system-wide (same failure mode as Batch 1) — Contact's own Hero
// content was never saved anywhere retrievable. Not fixed here (WordPress is
// user-managed); the adapter falls back to the real WordPress page title for
// Contact's Hero, same real-data-only fallback rule as Batch 1. See
// docs/phase-5c-batch-3.md §9 for the full report.
// ---------------------------------------------------------------------------

function pickImageUrl(raw: Raw, prefixedKey: string, plainKey: string): string | null {
  const img = asObj(pick(raw, prefixedKey, plainKey));
  return nonEmpty(img?.url as string | undefined);
}

export async function getTeamLocationsPage(): Promise<TeamLocationsPage | null> {
  const page = await fetchPage(batch3Pages.teamStandorte.id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? 'Team & Standorte';
  const prefix = 'tl';

  const leadershipIntro = pickStr(asObj(acf?.leadership_intro), `field_${prefix}_li_text`, 'text');

  function personGrid(
    sectionKey: string,
    base: string,
    count: number,
    opts: {
      introText?: string | null;
      hasLinkedin?: boolean;
      hasPhoto?: boolean;
      /** @default 'bio' — the `team` group uses `description` instead, confirmed live (not a guess). */
      bioPlainKey?: string;
    } = {},
  ): PersonGridContent {
    const section = asObj(acf?.[sectionKey]);
    const heading = pickStr(section, `${base}_heading`, 'heading');
    const intro = opts.introText ?? pickStrOrNull(section, `${base}_intro`, 'intro');
    const bioPlainKey = opts.bioPlainKey ?? 'bio';
    const people: Person[] = [];
    for (let i = 1; i <= count; i++) {
      const itemKey = `${base}_item_${i}`;
      const item = asObj(pick(section, itemKey, `item_${i}`));
      const name = pickStr(item, `${itemKey}_name`, 'name');
      const role = pickStr(item, `${itemKey}_title`, 'title');
      const bio = pickStr(item, `${itemKey}_${bioPlainKey}`, bioPlainKey);
      if (!name) continue;
      const person: Person = { name, role, bio };
      if (opts.hasLinkedin) {
        person.linkedinUrl = pickStrOrNull(item, `${itemKey}_linkedin`, 'linkedin');
      }
      if (opts.hasPhoto) {
        person.photoUrl = pickImageUrl(item, `${itemKey}_photo`, 'photo');
      }
      people.push(person);
    }
    return { heading, intro, people };
  }

  const locationsRaw = asObj(acf?.locations);
  const locBase = `field_${prefix}_loc`;
  const locationItems: LocationItem[] = [];
  for (let i = 1; i <= 7; i++) {
    const itemKey = `${locBase}_item_${i}`;
    const item = asObj(pick(locationsRaw, itemKey, `item_${i}`));
    const city = pickStr(item, `${itemKey}_city`, 'city');
    if (city)
      locationItems.push({ city, address: pickStrOrNull(item, `${itemKey}_address`, 'address') });
  }

  return {
    hero: normalizeHero(acf, prefix, title, 'subheading', 'intro'),
    founders: personGrid('founders', `field_${prefix}_founders`, 2, {
      introText: leadershipIntro,
      hasLinkedin: true,
    }),
    team: personGrid('team', `field_${prefix}_team`, 10, {
      hasLinkedin: true,
      hasPhoto: true,
      bioPlainKey: 'description',
    }),
    advisoryBoard: personGrid('advisory_board', `field_${prefix}_ab`, 5, {}),
    locations: {
      heading: pickStr(locationsRaw, `${locBase}_heading`, 'heading'),
      items: locationItems,
    },
    finalCta: normalizeFinalCta(acf, prefix),
  };
}

export async function getPressPage(): Promise<PressPage | null> {
  const page = await fetchPage(batch3Pages.presse.id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? 'Presse';
  const prefix = 'pr';

  const featuredRaw = asObj(acf?.featured_item);
  const featTitle = pickStr(featuredRaw, `field_${prefix}_feat_title`, 'title');
  const featCtaLabel = pickStrOrNull(featuredRaw, `field_${prefix}_feat_cta_label`, 'cta_label');
  const featCtaUrl = pickStrOrNull(featuredRaw, `field_${prefix}_feat_cta_url`, 'cta_url');
  const featuredItem = featTitle
    ? {
        heading: featTitle,
        description: pickStrOrNull(featuredRaw, `field_${prefix}_feat_description`, 'description'),
        link:
          featCtaLabel && featCtaUrl
            ? ({ label: featCtaLabel, url: featCtaUrl, target: '_blank', style: 'ghost' } as CTA)
            : null,
      }
    : null;

  const listRaw = asObj(acf?.press_list);
  const listBase = `field_${prefix}_list`;
  const items: PressListItem[] = [];
  for (let i = 1; i <= 9; i++) {
    const itemKey = `field_${prefix}_item_${i}`;
    const item = asObj(pick(listRaw, itemKey, `item_${i}`));
    const itemTitle = pickStr(item, `${itemKey}_title`, 'title');
    const url = pickStr(item, `${itemKey}_url`, 'url');
    if (itemTitle && url) {
      items.push({
        date: pickStr(item, `${itemKey}_date`, 'date'),
        title: itemTitle,
        excerpt: pickStr(item, `${itemKey}_excerpt`, 'excerpt'),
        ctaLabel: pickStr(item, `${itemKey}_cta_label`, 'cta_label') || 'Lesen',
        url,
      });
    }
  }

  const contactRaw = asObj(acf?.press_contact);
  const pcBase = `field_${prefix}_pc`;
  const pcHeading = pickStr(contactRaw, `${pcBase}_heading`, 'heading');
  const pcName = pickStrOrNull(contactRaw, `${pcBase}_name`, 'contact_name');
  const pcRole = pickStrOrNull(contactRaw, `${pcBase}_role`, 'contact_role');
  const pcEmail = pickStrOrNull(contactRaw, `${pcBase}_email`, 'contact_email');
  const pcLinkedin = pickStrOrNull(contactRaw, `${pcBase}_linkedin`, 'contact_linkedin');
  const pcRows: ContactDetailsRow[] = [];
  if (pcName) pcRows.push({ label: 'Name', value: pcName });
  if (pcRole) pcRows.push({ label: 'Rolle', value: pcRole });
  if (pcEmail) pcRows.push({ label: 'E-Mail', value: pcEmail, href: `mailto:${pcEmail}` });
  if (pcLinkedin) pcRows.push({ label: 'LinkedIn', value: pcLinkedin, href: pcLinkedin });

  return {
    hero: normalizeHero(acf, prefix, title),
    featuredItem,
    pressList: { heading: pickStr(listRaw, `${listBase}_heading`, 'heading'), items },
    pressContact: pcHeading
      ? {
          heading: pcHeading,
          description: pickStrOrNull(contactRaw, `${pcBase}_description`, 'description'),
          rows: pcRows,
        }
      : null,
  };
}

export async function getJobsPage(): Promise<JobsPage | null> {
  const page = await fetchPage(batch3Pages.jobs.id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? 'Jobs';
  const prefix = 'jobs';

  const cdRaw = asObj(acf?.company_description);
  const cdBase = `field_${prefix}_cd`;
  const companyDescription = [
    pickStrOrNull(cdRaw, `${cdBase}_p1`, 'paragraph_1'),
    pickStrOrNull(cdRaw, `${cdBase}_p2`, 'paragraph_2'),
  ].filter((p): p is string => !!p);
  const officeLocation = pickStrOrNull(cdRaw, `${cdBase}_office`, 'office_location');

  const opRaw = asObj(acf?.open_positions);
  const opBase = `field_${prefix}_op`;
  const positions: JobListItem[] = [];
  for (let i = 1; i <= 4; i++) {
    const itemKey = `${opBase}_pos_${i}`;
    const item = asObj(pick(opRaw, itemKey, `item_${i}`));
    const posTitle = pickStr(item, `${itemKey}_title`, 'title');
    const link = pickStr(item, `${itemKey}_link`, 'link');
    if (posTitle && link) positions.push({ title: posTitle, link });
  }
  const noOpenings = pick(opRaw, `${opBase}_none_open`, 'no_openings') === true;
  const noOpeningsText = pickStrOrNull(opRaw, `${opBase}_none_text`, 'no_openings_text');

  return {
    hero: normalizeHero(acf, prefix, title),
    companyDescription,
    officeLocation,
    benefits: normalizeTitledCardList(asObj(acf?.benefits), `field_${prefix}_ben`, 4),
    openPositions: {
      heading: pickStr(opRaw, `${opBase}_heading`, 'heading'),
      items: positions,
      noOpenings,
      noOpeningsText,
    },
  };
}

export async function getContactPage(): Promise<ContactPage | null> {
  const page = await fetchPage(batch3Pages.kontakt.id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? 'Kontakt';
  const prefix = 'ct';

  const ciRaw = asObj(acf?.contact_info);
  const ciBase = `field_${prefix}_ci`;
  const ciHeading = pickStr(ciRaw, `${ciBase}_heading`, 'heading');
  const email = pickStrOrNull(ciRaw, `${ciBase}_email`, 'email');
  const phone = pickStrOrNull(ciRaw, `${ciBase}_phone`, 'phone');
  const ciRows: ContactDetailsRow[] = [];
  if (email) ciRows.push({ label: 'E-Mail', value: email, href: `mailto:${email}` });
  if (phone)
    ciRows.push({ label: 'Telefon', value: phone, href: `tel:${phone.replace(/\s+/g, '')}` });

  const locRaw = asObj(acf?.location);
  const locBase = `field_${prefix}_loc`;
  const locHeading = pickStr(locRaw, `${locBase}_heading`, 'heading');
  const address = pickStrOrNull(locRaw, `${locBase}_address`, 'address');
  const mapLink = pickStrOrNull(locRaw, `${locBase}_map_link`, 'map_link');
  const hours = pickStrOrNull(locRaw, `${locBase}_hours`, 'hours');
  const locRows: ContactDetailsRow[] = [];
  if (address) locRows.push({ label: 'Adresse', value: address, href: mapLink });
  if (hours) locRows.push({ label: 'Öffnungszeiten', value: hours });

  const fiRaw = asObj(acf?.form_intro);
  const fiBase = `field_${prefix}_fi`;
  const fiTitle = pickStrOrNull(fiRaw, `${fiBase}_title`, 'title');
  const fiSubtitle = pickStrOrNull(fiRaw, `${fiBase}_subtitle`, 'subtitle');

  return {
    hero: normalizeHero(acf, prefix, title),
    contactInfo: { heading: ciHeading, rows: ciRows },
    location: { heading: locHeading, rows: locRows },
    formIntro: fiTitle ? { title: fiTitle, subtitle: fiSubtitle ?? '' } : null,
  };
}

// ---------------------------------------------------------------------------
// Batch 4 — Über uns (About Us)
//
// Confirmed correctly scoped to Page 4092 only (own group's fields present,
// no cross-page collision on hero/final_cta — unlike Jobs/Contact, which are
// STILL unfixed as of this batch, re-verified live, not assumed — see
// docs/phase-5d-about-us.md §10). The same harmless Jobs/Contact field
// leakage noise (company_description, benefits, open_positions,
// contact_info, location, form_intro) is present here too but unused by this
// model, same as every other page since Batch 2.
// ---------------------------------------------------------------------------

/** heading + optional description + a Link+Style CTA group — press_strip/vision's shape (distinct from IntroSection's plain-link variant). */
function introFromCtaGroup(
  section: Raw,
  base: string,
  descriptionPlainKey?: string,
): IntroSectionContent | null {
  const heading = pickStr(section, `${base}_heading`, 'heading');
  if (!heading) return null;
  return {
    heading,
    description: descriptionPlainKey
      ? pickStrOrNull(section, `${base}_${descriptionPlainKey}`, descriptionPlainKey)
      : null,
    link: pickCta(section, `${base}_cta`),
  };
}

export async function getAboutUsPage(): Promise<AboutUsPage | null> {
  const page = await fetchPage(batch4Pages.uberUns.id);
  if (!page) return null;
  const acf = getAcf(page.acf);
  const title = nonEmpty(page.title?.rendered) ?? 'Über uns';
  const prefix = 'au';

  return {
    hero: normalizeHero(acf, prefix, title),
    pressStrip: introFromCtaGroup(asObj(acf?.press_strip), `field_${prefix}_ps`),
    vision: introFromCtaGroup(asObj(acf?.vision), `field_${prefix}_vision`, 'description'),
    partnershipText: pickStrOrNull(asObj(acf?.partnership), `field_${prefix}_partner_text`, 'text'),
    finalCta: normalizeFinalCta(acf, prefix),
  };
}

/**
 * Content model for Phase 5A Batch 1 pages (Why IndiaWorks, For Companies,
 * Services, Process, Skilled Workers, Apprentices). Built from the ACTUAL
 * live ACF response shapes (verified per-page, not assumed from
 * acf-json/pages/*.json) — see docs/phase-5a-batch-1.md for the field
 * mapping and the known data gaps this model accounts for.
 *
 * Shared structures below are reused only where the underlying ACF shape is
 * genuinely identical across sections/pages — see docs/phase-5a-batch-1.md
 * "Reusable Components" for which sections map to which shape.
 */
import type { CTA } from './marketing';

export interface PageHeroContent {
  heading: string;
  subheading: string | null;
  description: string;
  cta: CTA | null;
}

export interface TitledItem {
  title: string;
  description: string;
}

/** heading (+ optional intro) + a list of title/description items + optional CTA. */
export interface TitledCardListContent {
  eyebrow?: string | null;
  heading: string;
  intro?: string | null;
  items: TitledItem[];
  cta?: CTA | null;
}

/** heading + a flat list of bullet strings (no title/description split) + optional CTA. */
export interface TextListContent {
  heading: string;
  items: string[];
  cta?: CTA | null;
}

/** heading + description only, with an optional single link — the simplest recurring shape. */
export interface IntroSectionContent {
  heading: string;
  description: string | null;
  link?: CTA | null;
}

export interface LinkCardItem {
  title: string;
  description: string;
  link: CTA;
}

/**
 * Linked-card grid with a heading + optional caption above it. Used for
 * "Solutions" (For Companies, both headings set) and "Industries" (Branchen,
 * heading1 omitted — single heading only).
 */
export interface LinkCardGridContent {
  heading1?: string;
  heading2: string;
  items: LinkCardItem[];
}

export interface ProcessStepDetailed {
  title: string;
  bullets: string[];
}

/** The detailed 6-step process (Process page) — distinct from the homepage's simple ProcessStep (title+description only, no bullets). */
export interface ProcessStepsDetailedContent {
  heading: string;
  intro: string | null;
  steps: ProcessStepDetailed[];
}

export interface TestimonialContent {
  quote: string;
  name: string;
  role: string;
  company: string;
}

export interface FinalCtaContent {
  heading: string;
  subheading?: string | null;
  description?: string | null;
  cta: CTA;
}

// ---------------------------------------------------------------------------
// Page-specific composed models
// ---------------------------------------------------------------------------

export interface WhyIndiaWorksPage {
  hero: PageHeroContent;
  reasons: TitledCardListContent;
  sustainable: TitledCardListContent;
  successFactors: TitledCardListContent;
  finalCta: FinalCtaContent | null;
}

export interface ForCompaniesPage {
  hero: PageHeroContent;
  socialProofHeading: string | null;
  benefits: TitledCardListContent;
  solutions: LinkCardGridContent;
  industriesTeaser: IntroSectionContent;
  testimonials: TestimonialContent[];
  finalCta: FinalCtaContent | null;
}

export interface ServicesPage {
  hero: PageHeroContent;
  advantages: TextListContent;
  services: TitledCardListContent;
  finalCta: FinalCtaContent | null;
}

export interface ProcessPage {
  hero: PageHeroContent;
  process: ProcessStepsDetailedContent;
  whyUs: TextListContent;
  finalCta: FinalCtaContent | null;
}

export interface SkilledWorkersPage {
  hero: PageHeroContent;
  whyIndia: TitledCardListContent;
  sectors: IntroSectionContent;
  testimonial: TestimonialContent | null;
  finalCta: FinalCtaContent | null;
}

export interface ApprenticesPage {
  hero: PageHeroContent;
  whyIndia: TextListContent | null;
  videoFeature: IntroSectionContent | null;
  sectors: IntroSectionContent | null;
  caseStudy: IntroSectionContent | null;
  miniProcess: TitledCardListContent;
  finalCta: FinalCtaContent | null;
}

// ---------------------------------------------------------------------------
// Batch 2 — Industries overview + 4 industry detail pages
// ---------------------------------------------------------------------------

export interface BranchenPage {
  hero: PageHeroContent;
  industries: LinkCardGridContent;
  whyUs: TextListContent;
  finalCta: FinalCtaContent | null;
}

/**
 * Shared shape for all 4 industry detail pages (Gesundheitswesen, Gastgewerbe,
 * Verkehr & Logistik, Handwerk) — confirmed structurally identical via live
 * API comparison, see docs/phase-5b-batch-2.md §6. `process` here is the
 * simple 4-step title/description shape (TitledCardListContent), distinct
 * from the detailed 6-step-with-bullets Process page in Batch 1
 * (ProcessStepsDetailedContent) — not the same component.
 */
export interface IndustryDetailPage {
  hero: PageHeroContent;
  roles: TitledCardListContent;
  process: TitledCardListContent;
  testimonials: TestimonialContent[];
  finalCta: FinalCtaContent | null;
}

// ---------------------------------------------------------------------------
// Batch 3 — Team & Locations, Press, Jobs, Contact
// ---------------------------------------------------------------------------

/** A person card — founders, team members, and advisory board all share this shape (some fields optional per group). */
export interface Person {
  name: string;
  role: string;
  bio: string;
  linkedinUrl?: string | null;
  photoUrl?: string | null;
}

export interface PersonGridContent {
  heading: string;
  intro?: string | null;
  people: Person[];
}

export interface LocationItem {
  city: string;
  address?: string | null;
}

export interface LocationListContent {
  heading: string;
  items: LocationItem[];
}

export interface TeamLocationsPage {
  hero: PageHeroContent;
  founders: PersonGridContent;
  team: PersonGridContent;
  advisoryBoard: PersonGridContent;
  locations: LocationListContent;
  finalCta: FinalCtaContent | null;
}

export interface PressListItem {
  date: string;
  title: string;
  excerpt: string;
  ctaLabel: string;
  url: string;
}

export interface PressListContent {
  heading: string;
  items: PressListItem[];
}

/** A labeled block of contact rows — reused for Contact's info/location sections and Press's press-contact card. */
export interface ContactDetailsRow {
  label: string;
  value: string;
  href?: string | null;
}

export interface ContactDetailsContent {
  heading: string;
  description?: string | null;
  rows: ContactDetailsRow[];
}

export interface PressPage {
  hero: PageHeroContent;
  featuredItem: IntroSectionContent | null;
  pressList: PressListContent;
  pressContact: ContactDetailsContent | null;
}

export interface JobListItem {
  title: string;
  link: string;
}

export interface JobListContent {
  heading: string;
  items: JobListItem[];
  noOpenings: boolean;
  noOpeningsText: string | null;
}

export interface JobsPage {
  hero: PageHeroContent;
  companyDescription: string[];
  officeLocation: string | null;
  benefits: TitledCardListContent;
  openPositions: JobListContent;
}

export interface ContactPage {
  hero: PageHeroContent;
  contactInfo: ContactDetailsContent;
  location: ContactDetailsContent;
  formIntro: { title: string; subtitle: string } | null;
}

// ---------------------------------------------------------------------------
// Batch 4 — Über uns (About Us)
// ---------------------------------------------------------------------------

export interface AboutUsPage {
  hero: PageHeroContent;
  /** "IndiaWorks ist bekannt aus" — heading + link only; logos are all empty in WordPress (no images uploaded yet), so no image slots are modeled. */
  pressStrip: IntroSectionContent | null;
  vision: IntroSectionContent | null;
  partnershipText: string | null;
  finalCta: FinalCtaContent | null;
}

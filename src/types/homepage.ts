/**
 * Normalized homepage content model. Aggregates the existing marketing types
 * (src/types/marketing.ts) — which already match each section component's
 * Props exactly — into one typed shape for the WordPress homepage adapter
 * (src/lib/wordpress/homepage.ts) to produce and src/pages/index.astro to
 * consume. Components never see WordPress-shaped data, only this.
 *
 * Phase 6A.1: the 6 sections that previously had real WordPress ACF data but
 * no Astro component (documented as a deferred gap since Phase 4C — see
 * docs/homepage-structure-audit.md) are now modeled here too. Every field
 * below traces to a real ACF field, verified live — none invented.
 */
import type {
  HeroContent,
  TrustBarItem,
  ServiceItem,
  AudienceItem,
  ProcessStep,
  StatItem,
  CTA,
} from './marketing';
import type { TitledCardListContent, TestimonialContent } from './pages';

export interface HomepageServices {
  heading: string;
  description: string | null;
  items: ServiceItem[];
  viewAllCta: CTA | null;
}

export interface HomepageAudience {
  heading: string;
  items: AudienceItem[];
}

export interface HomepageProcess {
  heading: string;
  steps: ProcessStep[];
}

export interface HomepageFinalCta {
  heading: string;
  description: string | null;
  cta: CTA;
}

export interface HomepageCertificationStrip {
  text: string;
  logoUrl: string | null;
}

export interface HomepagePartnerSpotlight {
  eyebrow: string | null;
  heading: string;
  description: string | null;
  items: string[];
  cta: CTA | null;
  imageUrl: string | null;
}

export interface HomepagePressMentionItem {
  name: string;
  logoUrl: string | null;
}

export interface HomepagePressMentions {
  heading: string;
  items: HomepagePressMentionItem[];
}

export interface Homepage {
  hero: HeroContent;
  certificationStrip: HomepageCertificationStrip | null;
  stats: StatItem[];
  trustBar: TrustBarItem[];
  services: HomepageServices;
  partnerSpotlight: HomepagePartnerSpotlight | null;
  whyUs: TitledCardListContent | null;
  audience: HomepageAudience;
  process: HomepageProcess;
  testimonial: TestimonialContent | null;
  pressMentions: HomepagePressMentions | null;
  /** Section heading only — post data comes from the existing Blog adapter, not this. */
  featuredContentHeading: string;
  finalCta: HomepageFinalCta;
}

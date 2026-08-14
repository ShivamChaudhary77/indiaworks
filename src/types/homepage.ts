/**
 * Normalized homepage content model. Aggregates the existing marketing types
 * (src/types/marketing.ts) — which already match each section component's
 * Props exactly — into one typed shape for the WordPress homepage adapter
 * (src/lib/wordpress/homepage.ts) to produce and src/pages/index.astro to
 * consume. Components never see WordPress-shaped data, only this.
 *
 * Scope note: only the 8 sections with an existing Astro component are
 * modeled here (matches the approved Phase 4A homepage structure). The
 * Homepage ACF group has additional sections with real content but no
 * matching component yet — see docs/phase-4-content-mapping.md.
 */
import type {
  HeroContent,
  TrustBarItem,
  ServiceItem,
  AudienceItem,
  ProcessStep,
  CTA,
} from './marketing';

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

export interface Homepage {
  hero: HeroContent;
  trustBar: TrustBarItem[];
  services: HomepageServices;
  audience: HomepageAudience;
  process: HomepageProcess;
  /** Section heading only — post data comes from the existing Blog adapter, not this. */
  featuredContentHeading: string;
  finalCta: HomepageFinalCta;
}

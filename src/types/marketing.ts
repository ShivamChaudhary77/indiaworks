/**
 * Content model for marketing/homepage sections — separate from the Blog/FAQ
 * model in src/types/content.ts. This is the Phase 4A "frontend is the source
 * of truth" spec: every field here is documented for WordPress/ACF in
 * docs/phase-4-cms-requirements.md, but none of it is backed by WordPress yet
 * — see src/data/homepage/ for the local mock data implementing it.
 */

export interface CTA {
  label: string;
  url: string;
  /** @default '_self' */
  target?: '_self' | '_blank';
  style: 'primary' | 'secondary' | 'ghost';
}

export interface NavLink {
  label: string;
  url: string;
}

export interface FooterColumn {
  heading: string;
  links: NavLink[];
}

export interface HeroContent {
  eyebrow?: string;
  heading: string;
  description: string;
  primaryCta: CTA;
  secondaryCta?: CTA;
  image: {
    url: string;
    alt: string;
    width: number;
    height: number;
  };
}

export interface TrustBarItem {
  label: string;
  icon: 'shield' | 'users' | 'briefcase' | 'compass' | 'check';
}

export interface ServiceItem {
  icon: 'shield' | 'users' | 'briefcase' | 'compass' | 'check';
  title: string;
  description: string;
  cta?: CTA;
}

export interface AudienceItem {
  title: string;
  description: string;
  cta?: CTA;
}

export interface ProcessStep {
  title: string;
  description: string;
}

export interface StatItem {
  value: string;
  label: string;
}

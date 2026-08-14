import type { TrustBarItem } from '../../types/marketing';

/**
 * Qualitative trust signals — deliberately not fabricated numbers (e.g.
 * "500+ placements"). No verified performance statistics exist yet; add real
 * ones here once available rather than inventing figures.
 */
export const trustBarItems: TrustBarItem[] = [
  { label: 'Ethical recruitment, always', icon: 'shield' },
  { label: 'ANABIN & Chancenkarte expertise', icon: 'compass' },
  { label: 'Healthcare & skilled trades focus', icon: 'briefcase' },
  { label: 'End-to-end pipeline support', icon: 'users' },
];

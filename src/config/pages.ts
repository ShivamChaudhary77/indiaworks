/**
 * Centralized WordPress Page ID / route configuration for Phase 5A Batch 1.
 * Single source of truth — do not hardcode these IDs/paths elsewhere.
 * See docs/phase-5a-batch-1.md for the API verification behind these values.
 */
export interface PageConfig {
  id: number;
  slug: string;
  path: string;
}

export const batch1Pages = {
  warumIndiaworks: { id: 4086, slug: 'warum-indiaworks', path: '/warum-indiaworks/' },
  fuerUnternehmen: { id: 4098, slug: 'fuer-unternehmen', path: '/fuer-unternehmen/' },
  leistungen: { id: 4102, slug: 'leistungen', path: '/fuer-unternehmen/leistungen/' },
  prozess: { id: 4104, slug: 'prozess', path: '/fuer-unternehmen/prozess/' },
  fachkraefte: { id: 4096, slug: 'fachkraefte', path: '/fuer-unternehmen/fachkraefte/' },
  azubis: { id: 4119, slug: 'azubis', path: '/fuer-unternehmen/azubis/' },
} as const satisfies Record<string, PageConfig>;

export const batch2Pages = {
  branchen: { id: 4088, slug: 'branchen', path: '/branchen/' },
  gesundheitswesen: { id: 4113, slug: 'gesundheitswesen', path: '/branchen/gesundheitswesen/' },
  gastgewerbe: { id: 4111, slug: 'gastgewerbe', path: '/branchen/gastgewerbe/' },
  verkehrLogistik: { id: 4090, slug: 'verkehr-logistik', path: '/branchen/verkehr-logistik/' },
  handwerk: { id: 4100, slug: 'handwerk', path: '/branchen/handwerk/' },
} as const satisfies Record<string, PageConfig>;

/**
 * Batch 3. Note: `/uber-uns/` (Page ID 4092, "About Us") exists live in
 * WordPress but is explicitly out of this batch's scope per the Phase 5C
 * brief — not included here, not implemented. See docs/phase-5c-batch-3.md.
 */
export const batch3Pages = {
  teamStandorte: { id: 4094, slug: 'team-standorte', path: '/uber-uns/team-standorte/' },
  presse: { id: 4106, slug: 'presse', path: '/uber-uns/presse/' },
  jobs: { id: 4108, slug: 'jobs', path: '/uber-uns/jobs/' },
  kontakt: { id: 4117, slug: 'kontakt', path: '/kontakt/' },
} as const satisfies Record<string, PageConfig>;

export const batch4Pages = {
  uberUns: { id: 4092, slug: 'uber-uns', path: '/uber-uns/' },
} as const satisfies Record<string, PageConfig>;

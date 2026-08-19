# Phase 5D — Über uns (About Us) + Dependency Validation

Documents the WordPress → Astro integration for `/uber-uns/` and the re-verification of two
dependencies flagged in Phase 5C. Structural/wireframe UI only. Extends the existing Batch 1/2/3
architecture; no parallel architecture was created. WordPress was not modified in any way.

## 1. API Verification

```
GET /wp-json/wp/v2/pages/4092 → HTTP 200
id: 4092, slug: uber-uns, status: publish, title: "About Us"
ACF: populated object, own group only:
  hero, press_strip, vision, partnership, final_cta
  (+ the same harmless Jobs/Contact leakage noise present on every page since Batch 2 —
   company_description, benefits, open_positions, contact_info, location, form_intro —
   unused by this page's model, see §10)
```

## 2. ACF Location Verification

**Correctly scoped to Page 4092 only** — confirmed by checking `hero` and `final_cta` (the two
fields most prone to collision in every prior batch) against their own field-key prefix
(`field_au_hero_*`, `field_au_fc_*`), both present and correct, matching the real Phase 4D
"About Us" defaults exactly. No issue to report for this group.

## 3. Page Structure

Sections found live, in order: Hero, Press Strip ("IndiaWorks ist bekannt aus" — heading + link
to Presse, no logos since none are uploaded), Vision (heading + description + link to Team &
Standorte), Partnership statement (single sentence, WE-Fair Fachkräfteallianz), Final CTA. No
team/stats/testimonial content lives on this page — those belong to `/uber-uns/team-standorte/`
(Batch 3), correctly not duplicated here.

## 4. ACF Mapping

| ACF Field                                                  | Astro Field       | Component                | Status                                                                                                          |
| ---------------------------------------------------------- | ----------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `hero.{heading,subheading,description,cta}`                | `hero`            | `PageHero.astro`         | PASS                                                                                                            |
| `press_strip.{heading,cta}` (6 `logo_N` fields all `null`) | `pressStrip`      | `IntroSection.astro`     | PASS — heading + link to `/uber-uns/presse/`; no logo images rendered (none exist in WordPress, not fabricated) |
| `vision.{heading,description,cta}`                         | `vision`          | `IntroSection.astro`     | PASS — links to `/uber-uns/team-standorte/`                                                                     |
| `partnership.text`                                         | `partnershipText` | inline `<Text>` in route | PASS — single-sentence statement, didn't warrant a new component                                                |
| `final_cta.*`                                              | `finalCta`        | `CTASection.astro`       | PASS                                                                                                            |

## 5. Components Reused

`PageHero.astro`, `IntroSection.astro`, `CTASection.astro`, `Breadcrumbs.astro`, `Section.astro`,
`Text.astro` — all unchanged. `IntroSection` needed a small extension to the adapter layer, not
the component itself: `press_strip`/`vision`'s "link" fields are full Link+Style CTA groups (not
IntroSection's usual bare-Link shape), so a small new adapter helper (`introFromCtaGroup()` in
`src/lib/wordpress/pages.ts`) builds the same `IntroSectionContent` output using the existing
`pickCta()` helper — the component itself required zero changes.

## 6. New Components

**None.** Every section on this page matched an existing shape from Batch 1–3.

## 7. Data Flow

```
WordPress Page 4092 → GET /wp-json/wp/v2/pages/4092 → getAboutUsPage() (src/lib/wordpress/pages.ts)
  → AboutUsPage model (src/types/pages.ts) → src/pages/uber-uns/index.astro → shared components
```

One request. No component has WordPress-specific knowledge.

## 8. Content Completeness

| Field                                                          | Rendered?    | Notes                                                                                                                     |
| -------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Hero, Press Strip heading/link, Vision, Partnership, Final CTA | YES          | All real, correct content                                                                                                 |
| Press Strip `logo_1..6`                                        | Not rendered | All `null` in WordPress — no images uploaded yet, not fabricated (same pattern as every prior batch's empty image fields) |

Nothing was silently dropped.

## 9. Related Pages

`/uber-uns/` correctly links forward to `/uber-uns/presse/` (via Press Strip) and
`/uber-uns/team-standorte/` (via Vision) — both real Astro routes built in Batch 3, confirmed
resolving (not WordPress URLs). The reverse direction — Team & Standorte, Presse, and Jobs linking
**back** to `/uber-uns/` via their breadcrumb parent crumb — was previously a dead link (flagged in
Phase 5C as "will 404 until `/uber-uns/` itself is built"). That dependency is now resolved: all 3
pages' breadcrumbs were updated to reference the new centralized `batch4Pages.uberUns.path` config
(previously a hardcoded `/uber-uns/` string) and confirmed live in the built HTML to link to a page
that now exists and returns 200.

## 10. Contact/Jobs Dependency Check

Re-verified live before doing anything else this phase, per explicit instruction not to assume a
fix:

```
GET /wp-json/wp/v2/pages/4117 (Kontakt) → hero still returns field_jobs_hero_* content
GET /wp-json/wp/v2/pages/4108 (Jobs)    → own fields correct except still sharing hero with Contact
```

**Status: still broken, unchanged since Phase 5C.** The Jobs and Contact ACF groups' location
rules have not yet been corrected by the user. **No code workaround was implemented** — the
existing Batch 3 fallback (Kontakt's Hero heading uses the real WordPress page title, "Contact",
rather than fabricated or borrowed content) continues to apply unchanged, and no `/kontakt/` code
was touched this phase. Once the user restricts each group's location rule (Jobs → Page 4108 only,
Contact → Page 4117 only), the existing adapter will pick up the correct content automatically —
no further Astro changes will be needed.

**Job-detail link check** (per the brief's §22 instruction): the 4 job-listing URLs referenced by
`/uber-uns/jobs/`'s Open Positions section (`/uber-uns/jobs/head-of-sales/`,
`/uber-uns/jobs/program-manager/`, `/uber-uns/jobs/praktikum-internationale-fachkraefte/`,
`/uber-uns/jobs/praktikum-deutsch-als-fremdsprache/`) were checked against the WordPress REST API
by slug — **none of the 4 exist as WordPress pages** (`GET /pages?slug=...` returns an empty array
for all 4). They are not part of any WordPress page/content architecture yet. Not fabricated, not
built, `JobList.astro`'s behavior unchanged (still links to the real, WordPress-provided relative
URLs as-is) — these will 404 until/unless a future phase creates those WordPress pages.

## 11. Testing

```
Build: PASS (77 pages, includes /uber-uns/ at the exact required URL)
TypeScript: PASS (0 errors)
ESLint: PASS
Format: PASS
API: PASS
Browser: PASS (0 console errors, 0 failed requests, 0 broken images)
```

## 12. Responsive QA

```
1920px: PASS   1440px: PASS   1024px: PASS
768px: PASS    390px: PASS    375px: PASS
```

Full 6-breakpoint QA run on `/uber-uns/` (the new page); all previously-built pages
(`/`, `/blog/`, `/faq/`, `/kontakt/`, all Batch 1–3 pages) were regression-checked at default
viewport for HTTP status, console errors, failed requests, and broken images — all clean, no
regressions from this phase's shared-config change.

## 13. Issues

- **Jobs/Contact ACF location-rule collision — still unresolved** (see §10). Reported again, not
  fixed, per explicit instruction. This is the only remaining blocker from any prior phase.
- 4 job-listing detail URLs referenced by the Jobs page do not correspond to any WordPress page yet
  — documented, not built, not fabricated.

## 14. Design Debt

Same baseline as every prior batch — existing Phase 4A design-system primitives only. No image
treatment (Press Strip's 6 logo slots are all empty in WordPress). No typography/spacing/hover
polish beyond what already exists in the reused components.

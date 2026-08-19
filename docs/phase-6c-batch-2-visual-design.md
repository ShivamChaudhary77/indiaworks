# Phase 6C — Batch 2 Visual Design (Branchen + Industry Detail)

Applies the approved Homepage (Phase 6A/6A.1) + Batch 1 (Phase 6B) visual
systems to the 5 Batch 2 pages: `/branchen/`, `/branchen/gesundheitswesen/`,
`/branchen/gastgewerbe/`, `/branchen/verkehr-logistik/`,
`/branchen/handwerk/`. Visual design only — the WordPress → REST → Adapter →
Model → Route → Components architecture from Phase 5B is unchanged.

## 1. Design Direction

Batch 2 reuses every established pattern (compact `PageHero`, top-accent card
grids, circled-check lists, minimal-accent testimonials, full-width dark CTA,
quiet breadcrumbs) with one genuinely new visual idea, scoped to exactly
where the brief asked for it: a navigation-hub card treatment for Branchen's
4 industry links, and a numbered variant of the existing card grid for the
industry pages' simple process. No new color themes, no per-industry
branding, no new components — both additions are optional props on existing
shared components, defaulting to prior behavior everywhere else.

Before touching any styling, Batch 2's route files were found still using
the pre-Phase-6B breadcrumb pattern (a separate `<Section><Breadcrumbs
/></Section>` block instead of `PageHero`'s integrated `breadcrumbs` prop) —
this was the first fix applied, bringing all 5 pages in line with Batch 1's
Hero pattern.

## 2. Branchen Overview Design (`/branchen/`)

Hero → Industry cards (`LinkCardGrid`, new `variant="feature"`) → Why Us
(`TextList`) → CTA. The industry grid is the page's real job — it needed to
read as a confident navigation hub, not another generic content-card row, so
`LinkCardGrid` gained a `feature` variant (Card `tint`, larger `text-xl`
title, a short `bg-accent-500` accent bar above the title, and an
always-visible `text-accent-600` link row instead of only-on-hover) used
here. Für Unternehmen's existing Solutions grid keeps the plain `default`
variant untouched.

## 3. Shared Industry Detail Design

All 4 industry pages (Gesundheitswesen, Gastgewerbe, Verkehr & Logistik,
Handwerk) share one route shape and one visual treatment, matching their
shared `IndustryDetailPage` data type and `fetchIndustryDetailPage()` fetcher
(docs/phase-5b-batch-2.md §6):

```
PageHero (breadcrumb + H1) → Roles (TitledCardGrid) →
Process (TitledCardGrid, numbered + tinted) → Testimonials (TestimonialGrid,
guarded empty) → CTA
```

**Roles vs. Process differentiation** — both fields share the exact same
`TitledCardListContent` shape and previously rendered with the identical
generic `TitledCardGrid` treatment, making an unordered set of roles
visually indistinguishable from an ordered process. Fixed by adding two
optional props to `TitledCardGrid`:

- `numbered` — renders a ringed step-number badge on each card (same visual
  language as `ProcessStepsDetailed`'s circles: `bg-brand-900`, white text,
  `ring-4 ring-white`), applied only to `process`.
- `background` — lets `process` sit on a `surface` tint while `roles` stays
  on the page's default white, giving the two adjacent card-grid sections a
  real visual boundary instead of the same-background merge problem found
  and fixed in Phase 6B (docs/phase-6b-batch-1-visual-design.md §9).

No connecting line was added between the numbered cards. Per §15 of the
brief this must stay the simple 4-item shape and not be forced into
`ProcessStepsDetailed` — and unlike Prozess's fixed 6-item/3-column layout, a
literal connector across this component's `sm:grid-cols-2 lg:grid-cols-3`
grid would need to reliably track a column count that changes across
breakpoints for an item count that varies 1–4 depending on the page's real
WordPress content. That's the same class of fragile-connector risk already
flagged for `Card` cascade overrides — declined for the same reason: it
would work by coincidence on today's data, not by design.

**Testimonials** — reuses Phase 6B's `background`/`spacing` props
(`background="default"` here, to separate from Process's `surface` tint
directly above it). Gastgewerbe has zero populated testimonial slots in
WordPress today — `TestimonialGrid`'s existing `testimonials.length > 0 &&`
guard already omits the section entirely rather than rendering an empty
card container, confirmed visually (Process's Section flows directly into
the CTA with no gap or placeholder).

## 4. Gesundheitswesen (`/branchen/gesundheitswesen/`)

H1 "Pflegekräfte und medizinisches Personal." 4 roles (Pflegefachkräfte,
Pflegehilfen, Medizinisches Assistenzpersonal, Bewerber mit hoher
Einsatzbereitschaft), 4-step numbered process, single testimonial (Riya,
Krankenpflegerin). Reads clearly as a distinct sector page through its own
real content, not through any color/theme change.

## 5. Gastgewerbe (`/branchen/gastgewerbe/`)

H1 "Verlässliche Kräfte für Küche, Service und Hotel." 4 roles (Küche,
Service, Housekeeping, Hotelmanagement), 4-step numbered process, zero
testimonials (correctly omitted, no empty container — see §3).

## 6. Verkehr & Logistik (`/branchen/verkehr-logistik/`)

H1 "Fachkräfte für Transport, Verkehr und Logistik" — the longest hero
heading in the batch, confirmed wrapping cleanly to 2 lines at all tested
widths with no overflow. 4 roles, 4-step numbered process, 1 testimonial
(Shubham).

## 7. Handwerk (`/branchen/handwerk/`)

H1 "Wenn Handarbeit zählt – setzen Sie auf verlässliche Profis mit Praxis" —
the longest H1 of any page built so far across the whole site; wraps to 2
lines at 1440px and stays fully readable down to 375px. 4 roles, 4-step
numbered process, 4 testimonials (Wasim, Aman, Ajit, Arjit) — the only Batch
2 page with a full 4-testimonial grid, confirmed wrapping into a 3+1 layout
without breaking the section's spacing rhythm.

## 8. Shared Components Modified

- `src/components/ui/Card.astro` — added optional `tint` prop (brand-tinted
  surface). Implemented as an explicit variant selecting one of two complete
  class strings, not a composed override — passing a `bg-*` utility through
  `class` would fight the component's own hardcoded background in Tailwind's
  generated stylesheet order, the same cascade hazard already documented in
  Phase 6A/6B. `tint` defaults to `false`; the resulting class string for
  `tint=false` is set-equal to the pre-Phase-6C output, confirmed via visual
  regression (§17).
- `src/components/pages/TitledCardGrid.astro` — added optional `numbered`
  and `background` props, both defaulting to prior behavior.
- `src/components/pages/LinkCardGrid.astro` — added optional `variant`
  (`'default' | 'feature'`), defaulting to `'default'` (Für Unternehmen's
  Solutions grid unchanged).
- All 5 Batch 2 route files — removed the standalone breadcrumb `Section`,
  now pass `breadcrumbs` to `PageHero`; industry detail pages' `process` grid
  now passes `background="surface" numbered`; their `TestimonialGrid` now
  passes `background="default"`; Branchen's `LinkCardGrid` now passes
  `variant="feature"`.

## 9. New Components

None. `Card`, `TitledCardGrid`, and `LinkCardGrid` were extended with
optional, backward-compatible props rather than cloned.

## 10. Section Background Rhythm

Industry detail pages: Hero (`surface`) → Roles (`default`/white) → Process
(`surface`, numbered) → Testimonials (`default`/white, when present) → CTA
(`brand`/dark). This isn't a mechanical alternation — the boundary exists
specifically because Roles and Process share a content shape (both card
grids) and needed a real background break to avoid the exact same-background
merge problem Phase 6B found between Batch 1's Industries-teaser and
Testimonials sections. Branchen overview: Hero (`surface`) → Industries
(`default`/white, tinted cards) → Why Us (`surface`) → CTA (`brand`) — a
natural alternation since each section is already a distinct content type.

## 11. Heading / H1 Audit

Verified by reading rendered HTML (not assumed) at 1440px for every route.

| Route                         | H1 Count | H1 Text                                                                 | Status |
| ----------------------------- | -------- | ----------------------------------------------------------------------- | ------ |
| `/branchen/`                  | 1        | "Fachkräfte und Azubis für Ihre Branche"                                | PASS   |
| `/branchen/gesundheitswesen/` | 1        | "Pflegekräfte und medizinisches Personal"                               | PASS   |
| `/branchen/gastgewerbe/`      | 1        | "Verlässliche Kräfte für Küche, Service und Hotel"                      | PASS   |
| `/branchen/verkehr-logistik/` | 1        | "Fachkräfte für Transport, Verkehr und Logistik"                        | PASS   |
| `/branchen/handwerk/`         | 1        | "Wenn Handarbeit zählt – setzen Sie auf verlässliche Profis mit Praxis" | PASS   |

All 5 hierarchies descend logically (`H1 > H2 > H3`, no skipped levels). The
H1 in every case is `PageHero`'s rendering of the Hero ACF heading
(`normalizeHero()` falls back to `page.title.rendered` only when the Hero
heading field itself is empty — confirmed none of the 5 pages hit that
fallback). Breadcrumbs render as a `<nav>`, never a heading.

**Pages**: Hero heading = the H1, confirmed on all 5 routes.
**Blog Posts**: regression-checked `/blog/ratgeber-anabin-erklaert/` — H1
count = 1, H1 text = "ANABIN-Anerkennung: Was Arbeitgeber wissen müssen" (the
post title). Blog Detail does not use `PageHero`, so there is no duplicate-H1
risk from this phase's changes — confirmed structurally, not just by count.

## 12. Responsive Behavior

Tested at 1920/1440/1024/768/390/375px on all 5 Batch 2 pages —
zero horizontal overflow. Handwerk's long H1 and Verkehr & Logistik's long H1
both wrap cleanly at every width. Numbered process cards stack to a single
column below `sm` with no orphaned connector artifacts (none were built, per
§3). Industry cards on `/branchen/` stack to one column on mobile, tinted
surface and accent bar intact.

## 13. Accessibility

Exactly one H1 per page (verified programmatically against rendered HTML,
not assumed), logical heading descent, 0 `<img>` without `alt` across all 5
pages (moot today since no image fields exist — see §16 — but the check ran
regardless). Breadcrumb `aria-current="page"` unchanged from Phase 6B.
Industry cards are full-card `<a>` links (via `Card href`) so the entire tile
is keyboard- and pointer-actionable, not just the visible "Mehr über X" text;
global `:focus-visible` styling applies unchanged.

## 14. Performance

No new dependencies, no new components, no new icons (the accent-bar marker
is a plain styled `<span>`, not an icon). All interaction remains CSS-only
and respects the global `prefers-reduced-motion` rule.

## 15. SEO/AEO/GEO Regression

Not touched — canonical, title/description, sitemap, robots, and
`BreadcrumbList` schema generation are unchanged. No industry-specific schema
was added; the existing schema architecture doesn't have a clear semantic
slot for one and the brief scoped this as visual-only.

## 16. Image Readiness

| Page               | Section               | Current Image Field        | Status | Suggested Ratio | Suggested Orientation    |
| ------------------ | --------------------- | -------------------------- | ------ | --------------- | ------------------------ |
| Branchen           | Hero                  | No current ACF image field | N/A    | 4:3             | Landscape                |
| Branchen           | Industry cards (4×)   | No current ACF image field | N/A    | 1:1             | Square (icon/photo tile) |
| Gesundheitswesen   | Hero                  | No current ACF image field | N/A    | 4:3             | Landscape                |
| Gesundheitswesen   | Testimonial (Riya)    | No current ACF image field | N/A    | 1:1             | Square (avatar)          |
| Gastgewerbe        | Hero                  | No current ACF image field | N/A    | 4:3             | Landscape                |
| Verkehr & Logistik | Hero                  | No current ACF image field | N/A    | 4:3             | Landscape                |
| Verkehr & Logistik | Testimonial (Shubham) | No current ACF image field | N/A    | 1:1             | Square (avatar)          |
| Handwerk           | Hero                  | No current ACF image field | N/A    | 4:3             | Landscape                |
| Handwerk           | Testimonials (4×)     | No current ACF image field | N/A    | 1:1             | Square (avatar)          |

Checked directly against `IndustryDetailPage`/`BranchenPage` in
`src/types/pages.ts` and `fetchIndustryDetailPage()`/`getBranchenPage()` in
`src/lib/wordpress/pages.ts` — neither the shared Hero, roles, process, nor
testimonial normalizers read any image field for these 5 pages. Same finding
as Batch 1 (docs/phase-6b-batch-1-visual-design.md §14): no image slots exist
to resolve or leave a placeholder for, so nothing was fabricated. All layouts
were built text-first; a future image field would slot into the existing
Hero/Card/Testimonial layouts without structural rework.

## 17. Batch 1 Regression

Re-tested all 6 Batch 1 routes at all 6 breakpoints after the `Card`/
`TitledCardGrid` prop additions (both shared with Batch 1). 0 console errors,
0 overflow, correct H1 counts — identical to the Phase 6B results. Visual
spot-check (`/warum-indiaworks/`, full-page screenshot) is pixel-equivalent
to the Phase 6B baseline screenshot; `Card`'s `tint=false` default class
string is set-equal to its pre-Phase-6C output, so no visual change was
possible for any call site that doesn't pass the new props.

## 18. Homepage Regression

Re-tested `/` at all 6 breakpoints — 0 console errors, 0 overflow, 1 H1.
Homepage uses `TitledCardGrid` (Why Us) and `Card` indirectly through several
components; none of the homepage's call sites pass the new `numbered`,
`background`, `tint`, or `variant` props, so rendering is unchanged.

## 19. Blog/FAQ Regression

`/blog/`, `/blog/ratgeber-anabin-erklaert/`, `/faq/` re-tested — 0 console
errors, 0 overflow (except the pre-existing table overflow noted below), 1
H1 each, no visual changes (none of the touched components are used on these
routes).

**Found, not fixed**: `/blog/ratgeber-anabin-erklaert/` overflows
horizontally at 390px/375px (`scrollWidth` 553px against a 390px viewport).
Root cause identified: the post's rich-text body contains a `<table>`
(procedure/authority/duration/cost comparison) with no horizontal-scroll
wrapper in the article's `.prose` typography styles, so the table forces the
whole page wider than the viewport on mobile. This is a pre-existing issue,
unrelated to any component touched in Phase 6B or 6C, and is not a
duplicated-H1 bug — the one condition under which this phase's brief
authorized a Blog fix. Left unfixed per the explicit stop condition;
flagging for the Blog visual-design phase (or a standalone fix if the user
wants it addressed sooner, since it's a real mobile UX issue today).

## 20. Design Debt

- Blog Detail mobile table overflow — see §19. Only design debt carried
  forward from this phase's regression checks; no new design debt was
  created by the Batch 2 work itself.

## 21. Files Changed

**Modified:**

- `src/components/ui/Card.astro`
- `src/components/pages/TitledCardGrid.astro`
- `src/components/pages/LinkCardGrid.astro`
- `src/pages/branchen/index.astro`
- `src/pages/branchen/gesundheitswesen.astro`
- `src/pages/branchen/gastgewerbe.astro`
- `src/pages/branchen/verkehr-logistik.astro`
- `src/pages/branchen/handwerk.astro`

**No WordPress changes. No new components. No architecture/data-flow
changes. No routes changed.**

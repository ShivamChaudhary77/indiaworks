# Phase 6B — Batch 1 Inner Page Visual Design

Applies the Phase 6A/6A.1 homepage visual language to the 6 Batch 1 inner pages
(`/warum-indiaworks/`, `/fuer-unternehmen/`, `/fuer-unternehmen/leistungen/`,
`/fuer-unternehmen/prozess/`, `/fuer-unternehmen/fachkraefte/`,
`/fuer-unternehmen/azubis/`). Visual design only — the WordPress → REST →
Adapter → Model → Route → Components architecture from Phase 5A is unchanged.

## 1. Inner Page Design Direction

Inner pages read as the same site as the homepage, at a calmer register: a
compact Page Hero instead of the homepage's full marketing Hero, restrained
card treatments (a static top accent bar, not a hover-color composition), and
the same white / surface / brand-dark background rhythm used to separate
sections without falling into a mechanical alternation. Kumbh Sans, the brand
green/orange palette, `Heading`/`Text`/`Button`/`Card` tokens, and shadow
scale are reused as-is — no second visual language, no new components beyond
what the shared `src/components/pages/` set already provided from Phase 5A.

## 2. Shared Visual Patterns

**Page Hero** (`PageHero.astro`) — breadcrumb (optional) → compact H1
(`size="h2"` scale, not the homepage's marketing-scale H1) → subheading →
description → CTA, on a `surface` background with a small top-right blur
accent (smaller than the homepage Hero's). Breadcrumb now lives inside the
Hero rather than a separate stacked `Section`.

**Section Header** — eyebrow (optional, `text-brand-700` caption) + `Heading
as="h2"`, `max-w-2xl`, consistent across `IntroSection`, `LinkCardGrid`,
`TitledCardGrid`.

**Card Grids** — one intentional pattern per content shape, not "everything is
a rounded card": `TitledCardGrid` (title+description, static `border-t-2
border-t-brand-200` accent, no color-changing hover to avoid a Tailwind
cascade conflict — see §3), `LinkCardGrid` (title+description+link, hoverable
`Card`, `arrow-right` icon that shifts on hover).

**Rich content / lists** — `TextList` uses a circled check badge
(`bg-brand-50` circle, `text-brand-700` check icon) instead of a bare icon,
matching the homepage's checklist treatment more closely than a plain glyph.

**Process/Steps** — `ProcessStepsDetailed` adds a dashed connector
(`border-dashed border-brand-200`) behind a ringed step-number circle
(`bg-brand-900` circle, `ring-4 ring-white`), reusing the homepage Process
section's exact pattern. The connector is positioned near the top of the
`<ol>` and by design only visually spans the first row on multi-row grids
(confirmed acceptable on Prozess's 6-step/3-column/2-row layout, matching the
homepage's own multi-row wrapping behavior).

**Testimonials** — `TestimonialGrid` uses a minimal `border-l-2
border-l-accent-500` accent on the `Card`, deliberately avoiding oversized or
decorative quotation marks per the brief. Gained optional `background`
(`'default' | 'surface'`, default unchanged at `'surface'`) and `spacing`
(`'default' | 'compact'`, default unchanged at `'default'`) props so routes
can alternate backgrounds against an adjacent same-background section — see
§9 for why this was needed. Homepage's existing call site passes neither prop,
so its rendering is byte-for-byte unchanged.

**CTA Sections** — `CTASection.astro` reused unchanged (dark `brand-900`
background, white H2, `accent-400` subheading, `brand-100` description,
primary button, soft blur accent). No compact variant was needed — all 6
Batch 1 pages use it full-width exactly as the homepage's Final CTA does.

**Breadcrumbs** — rewritten for restraint: `text-sm`, muted slate links,
`chevron-down` rotated -90° as a separator instead of literal "/", the current
page as a plain `aria-current="page"` span rather than a styled link. No
longer competes visually with the H1 below it.

## 3. Components Modified

- `src/components/navigation/Breadcrumbs.astro` — full rewrite (chevron
  separator, muted styling, `aria-current`).
- `src/components/pages/PageHero.astro` — integrated optional `breadcrumbs`
  prop, compact H1 scale, smaller decorative blur.
- `src/components/pages/TitledCardGrid.astro` — top-accent-bar card
  treatment, `font-bold` heading. The accent bar is deliberately **not**
  composed with `Card`'s own `hoverable` border-color hover: `hoverable` sets
  `hover:border-brand-300` on all four sides, and layering a
  `hover:border-t-accent-500` override on top repeats the exact Tailwind
  stylesheet-order ambiguity already discovered and fixed in Phase 6A's
  `AudienceSection.astro` (documented in
  `docs/phase-6a-homepage-visual-design.md`) — generated CSS order, not HTML
  class order, decides the winner, so the two conflicting hover rules for the
  same property fight unpredictably. Caught in review before any test ran;
  the top bar is static color instead.
- `src/components/pages/TextList.astro` — circled check badge instead of a
  bare icon.
- `src/components/pages/ProcessStepsDetailed.astro` — dashed connector line +
  ringed step-number circle.
- `src/components/pages/LinkCardGrid.astro` — real `arrow-right` `Icon` with
  hover-shift instead of a plain "→" character; added `Icon` import.
- `src/components/pages/IntroSection.astro` — link hover color aligned to
  `accent-600` (was `brand-900`), `font-semibold`.
- `src/components/pages/TestimonialGrid.astro` — minimal left-accent border;
  added optional `background`/`spacing` props (defaults preserve prior
  behavior, see §9).
- All 6 Batch 1 route files — removed the separate `<Section><Breadcrumbs
/></Section>` block, now pass `breadcrumbs` directly to `PageHero`.

## 4. New Components

None. Every visual requirement was met by enhancing the existing shared
`src/components/pages/` set — no page-specific duplicates, no universal
dynamic section component, per the brief.

## 5. Warum IndiaWorks (`/warum-indiaworks/`)

Three `TitledCardGrid` sections in sequence (Reasons → Sustainable approach →
Success factors) differentiate the company on credibility rather than price:
"Geprüfte Fachkräfte," "Starke Partnerschaften," "Expertise & Erfahrung," etc.
Alternates white → white → white with a `surface` Hero — kept intentionally
calm since the page's job is reassurance, not conversion pressure; the single
final CTA carries the conversion moment.

## 6. Für Unternehmen (`/fuer-unternehmen/`)

Uses all seven real WordPress sections: Hero → social-proof strip (bordered,
`border-y border-slate-100`, echoing the homepage Certification Strip pattern
without importing that homepage-specific component) → Benefits
(`TitledCardGrid`) → Solutions (`LinkCardGrid`, 4 items linking to the other
Batch 1 pages) → Industries teaser (`IntroSection`) → Testimonials (3-up) →
Final CTA. The Industries teaser and Testimonials both sit on `surface`
background by default, which visually merged them into one confusing block
(see §9) — fixed by giving Testimonials `background="default"
spacing="compact"` on this route only.

## 7. Leistungen (`/fuer-unternehmen/leistungen/`)

Hero → Advantages (`TextList`, checklist) → Services (`TitledCardGrid`, 4
items: Fachkräftevermittlung, Visa-/Anerkennungsprozesse, Onboarding &
Integration, Langfristige Begleitung) → Final CTA. Service-oriented hierarchy
reads cleanly at a glance — checklist first establishes "why," card grid
answers "what."

## 8. Prozess (`/fuer-unternehmen/prozess/`)

Hero → 6-step `ProcessStepsDetailed` (3-column/2-row on desktop, each step
numbered with the ringed-circle + dashed-connector treatment, each with its
own bullet sublist) → Why Us (`TextList`) → Final CTA. Step count is entirely
data-driven (`content.steps.map`) — nothing hardcodes 6.

## 9. Fachkräfte (`/fuer-unternehmen/fachkraefte/`)

Hero → Why India (`TitledCardGrid`, 6 items in a 3×2 grid) → Sectors
(`IntroSection`) → single Testimonial → Final CTA. Same background-merge issue
as Für Unternehmen: the Sectors intro (`surface`, `spacing="compact"`) was
directly followed by the Testimonial (`surface`, `spacing="default"`),
producing an oversized gap and no visual boundary — the testimonial quote
read as if it were unrelated floating content rather than evidence supporting
the Sectors heading above it. Fixed the same way: `TestimonialGrid
background="default" spacing="compact"` on this route.

## 10. Azubis (`/fuer-unternehmen/azubis/`)

The richest page structurally: Hero → Why India (`TextList`) → optional Video
Feature, Sectors, Case Study (three `IntroSection` instances, alternating
`surface`/`default`/`surface` backgrounds for rhythm) → Mini Process
(`TitledCardGrid`, 4 short items) → Final CTA. All four optional fields
(`whyIndia`, `videoFeature`, `sectors`, `caseStudy`) are guarded with
conditionals in the route (`{page.videoFeature && ...}` etc.) so a genuinely
empty field degrades gracefully rather than rendering an empty heading block.

## 11. Responsive Behavior

Tested at 1920 / 1440 / 1024 / 768 / 390 / 375px on all 6 Batch 1 pages plus
homepage/blog/faq regression — zero horizontal overflow at any breakpoint
(`document.documentElement.scrollWidth` never exceeded `window.innerWidth`).
The Prozess dashed connector is `hidden lg:block`, so mobile falls back to a
plain vertical numbered list with no stray line fragments.

## 12. Accessibility

Exactly one `<h1>` per page (verified programmatically), logical heading
descent (`H1 > H2 > H3...`, no skipped levels), zero `<img>` elements without
an `alt` attribute across all 9 tested pages. Breadcrumb `<nav
aria-label="Breadcrumb">` with `aria-current="page"` on the active crumb.
Checklist icons in `TextList` are decorative (adjacent text carries the
meaning) — no redundant `aria-label` added. Keyboard/focus states are
inherited unchanged from Phase 6A's `Button`/`Card`/link focus rings, not
touched this phase.

## 13. Performance

No new dependencies. No React/Vue/Svelte, no animation or slider libraries,
no new icon package — `LinkCardGrid`'s new `arrow-right` usage draws from the
existing `Icon.astro` sprite/registry already used sitewide. All interaction
(card hover, link hover, arrow shift) is CSS-only and respects the global
`prefers-reduced-motion` rule from Phase 6A.

## 14. Image Requirements

**Current state: no image field exists anywhere in the Batch 1 data model.**
`src/types/pages.ts` was checked directly — `WhyIndiaWorksPage`,
`ForCompaniesPage`, `ServicesPage`, `ProcessPage`, `SkilledWorkersPage`, and
`ApprenticesPage` (and the shared `PageHeroContent`, `TitledCardListContent`,
`TestimonialContent`, etc. they compose from) carry no `image`/`photoUrl`-type
field. This isn't a "pending upload" gap the way the homepage Hero image was
in Phase 6A.1 (where the ACF field existed but the adapter mishandled its
shape) — for Batch 1, no ACF image field has been modeled at all, so there is
nothing to resolve or fabricate a placeholder for. All 6 pages were laid out
text-first for this reason, with no image-shaped gaps left in any hero or
card grid.

If imagery is wanted on these pages in future, it needs new ACF fields first
(a WordPress task, not an Astro one) — recommended candidates, for later
consideration only:

| Page                        | Candidate slot                     | Recommended aspect ratio | Orientation                                                                           |
| --------------------------- | ---------------------------------- | ------------------------ | ------------------------------------------------------------------------------------- |
| All 6                       | Page Hero side/background image    | 4:3 or 1:1               | Landscape or square, mirrors homepage Hero's portrait-style photo treatment if reused |
| Fachkräfte, Für Unternehmen | Testimonial author photo           | 1:1                      | Square (small avatar)                                                                 |
| Azubis                      | Video Feature thumbnail (Adarsh)   | 16:9                     | Landscape (video-poster convention)                                                   |
| Azubis                      | Case Study photo (Haritha/Galileo) | 4:3                      | Landscape                                                                             |

## 15. Homepage / Blog / FAQ Regression

Homepage (`/`), `/blog/`, and `/faq/` were re-tested at all 6 breakpoints
after the `TestimonialGrid` prop additions (§9) since that's a shared
component. Homepage's testimonial call site passes neither new prop, so its
render is unchanged — confirmed visually via full-page screenshot alongside
the automated 0-console-error/0-overflow/1-H1 checks. Neither Blog nor FAQ
use any component touched this phase; both pass the same automated checks
with no visual review needed.

## 16. Design Debt

- `/fuer-unternehmen/`'s "Branchen, in denen wir Sie unterstützen" (Industries
  we support) heading is followed by testimonials, not an industries list —
  the `industriesTeaser` field is a short intro+link (presumably pointing to
  `/branchen/`) with no card grid of its own, and the adjacent testimonials
  have no section heading of their own in the data model. The background/
  spacing fix in §9 makes these read as two distinct blocks instead of one
  confusing block, but the heading-to-content pairing is still a WordPress
  content-model question, not something to solve by fabricating a
  "testimonials" heading string. Flagging for the user's WordPress content
  review, not fixed here.
- No image fields exist in the Batch 1 model at all (§14) — every hero and
  card grid is text-only by data-model design, not by omission.

## 17. Files Changed

**Modified:**

- `src/components/navigation/Breadcrumbs.astro`
- `src/components/pages/PageHero.astro`
- `src/components/pages/TitledCardGrid.astro`
- `src/components/pages/TextList.astro`
- `src/components/pages/ProcessStepsDetailed.astro`
- `src/components/pages/LinkCardGrid.astro`
- `src/components/pages/IntroSection.astro`
- `src/components/pages/TestimonialGrid.astro`
- `src/pages/warum-indiaworks.astro`
- `src/pages/fuer-unternehmen/index.astro`
- `src/pages/fuer-unternehmen/leistungen.astro`
- `src/pages/fuer-unternehmen/prozess.astro`
- `src/pages/fuer-unternehmen/fachkraefte.astro`
- `src/pages/fuer-unternehmen/azubis.astro`

**No WordPress changes. No new components. No architecture/data-flow
changes.**

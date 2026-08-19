# Phase 6A.1 — Homepage Section Completeness & Image Fix

Completes the homepage against the real WordPress ACF data and existing-site content model, and
fixes the Hero image data flow. Full investigation detail lives in
`docs/homepage-structure-audit.md`; this document reports the fix and completion work.

## 1. Existing Homepage Structure

See `docs/homepage-structure-audit.md` §1 — reused the existing Phase 4 audit
(`docs/existing-site-audit.md`), not re-scraped, since it already documents the real site's
homepage structure accurately and nothing about that structure has changed.

## 2. Current Astro Homepage Structure

See `docs/homepage-structure-audit.md` §2 — 8 of 14 real sections were implemented; 6 had real
WordPress content but no component, a gap explicitly documented (not accidental) since Phase 4C.

## 3. Missing Sections Found

Certification Strip, Stats, Partner Spotlight, Why Us, Testimonial, Press Mentions — all 6
confirmed live with real ACF content, detailed in `docs/homepage-structure-audit.md` §3.

## 4. Sections Added

All 6, in their ACF-authored order, positioned between the existing sections exactly where that
order places them (not appended at the end): Hero → **Certification Strip** → **Stats** → Trust
Bar → Services → **Partner Spotlight** → **Why Us** → Audience → Process → **Testimonial** →
**Press Mentions** → Featured Content → FAQ Preview → Final CTA.

## 5. Sections Intentionally Not Added

The old site's "Tailored-solution banner" (a 3-step mini-process summary) has no ACF field —
`docs/existing-site-audit.md` marked its content `[NEEDS REVIEW]` at the time and no corresponding
field was ever built into the Homepage ACF group in Phase 4B. Not added here — no real content
exists to source it from, and inventing one would violate the explicit no-fabrication rule. If
wanted, it needs a new ACF field first (documented as a future WordPress task, §11).

## 6. WordPress ACF Mapping

| ACF Field                                                                  | Shape                                           | Astro Field          | Component                                      |
| -------------------------------------------------------------------------- | ----------------------------------------------- | -------------------- | ---------------------------------------------- |
| `certification_strip.{text, logo}`                                         | text + attachment ID                            | `certificationStrip` | `CertificationStrip.astro`                     |
| `stats.item_1/2.{value, label}`                                            | 2 stat items                                    | `stats`              | `StatsSection.astro`                           |
| `partner_spotlight.{eyebrow, heading, description, item_1..3, cta, image}` | eyebrow+heading+description+checklist+cta+image | `partnerSpotlight`   | `PartnerSpotlight.astro`                       |
| `why_us.{eyebrow, heading, item_1..3, cta}`                                | eyebrow+heading+items+cta                       | `whyUs`              | `TitledCardGrid.astro` (reused)                |
| `testimonial.{quote, author_name, author_role}`                            | single testimonial                              | `testimonial`        | `TestimonialGrid.astro` (reused, 1-item array) |
| `press_mentions.{heading, item_1..5.{name, logo}}`                         | heading + named outlets                         | `pressMentions`      | `PressMentions.astro`                          |

All mapped directly — no new WordPress fields were needed.

## 7. Hero Image Root Cause

Traced the full chain live rather than assuming: `GET /wp-json/wp/v2/pages/3779` →
`acf.hero.image` returned the bare integer `4083` (an attachment ID), not
`{url, alt, width, height}`. The adapter's existing type guard,
`image && typeof image === 'object' && nonEmpty(image.url)`, evaluates `typeof 4083 === 'object'`
as `false`, so it silently and "correctly" (per its own logic) fell through to the placeholder —
this was never a CSS/frontend rendering issue, confirmed before writing any fix. Root cause: the
Hero Image ACF field's "Return Format" setting in WordPress is "Image ID," not "Image Array" —
`certification_strip.logo` (attachment ID `590`) has the same configuration and would have hit the
identical failure mode had it been wired up without the fix.

## 8. Hero Image Fix

Astro-side only, no WordPress change:

- `src/types/wordpress.ts`: `WPImageValue` widened to include `number` (the bare-ID shape),
  documented inline as the observed cause.
- `src/lib/wordpress/media.ts`: new `resolveWPImage(image, fallbackAlt)` — handles all 3 real
  shapes (Image Array, bare ID via one `GET /media/{id}` request, empty) and returns a consistent
  `{url, alt, width, height} | null`.
- `src/lib/wordpress/homepage.ts`: `normalizeHeroImage()` now `await`s `resolveWPImage()` instead
  of doing its own type check; `normalizeHero()`/`getHomepage()` updated to be `async` accordingly
  (parallelized via `Promise.all` alongside the other 2 image-resolving sections to avoid
  serial-request overhead).

**Verified end-to-end**: the built homepage's Hero `<img>` now points at
`https://hotpink-hawk-979717.hostingersite.com/wp-content/uploads/2026/08/hero-section-image.png`
(the real uploaded photo) and loads successfully (confirmed via automated `naturalWidth` check, not
just presence in the HTML). The placeholder is untouched and still used correctly when a field is
genuinely empty (verified: `partner_spotlight.image` is empty in WordPress today, and
`PartnerSpotlight.astro` correctly renders its single-column no-image layout rather than a broken
`<img>` tag).

## 9. New/Modified Components

**New**: `CertificationStrip.astro`, `StatsSection.astro`, `PartnerSpotlight.astro` (gracefully
degrades to a single-column layout when no image exists, since `partner_spotlight.image` is
currently empty), `PressMentions.astro` (renders outlet names as text when `logo` is empty, which
is the case for all 5 today — never fabricates a logo).

**Reused, not duplicated**: `TitledCardGrid.astro` and `TestimonialGrid.astro` (both from
`src/components/pages/`, originally built for Batch 1–3 inner pages) — confirmed their existing
shapes matched `why_us`/`testimonial` exactly before reusing. `TitledCardGrid` gained one small
optional `eyebrow` prop (used by `why_us`); `TestimonialGrid`'s heading was switched from a
hardcoded `<h2>` to the shared `Heading` component for Phase 6A visual consistency now that it's
used on the homepage too.

## 10. Data Flow

Unchanged shape, same principle as every prior phase: `WordPress Page 3779 → REST →
getHomepage() → Homepage model → index.astro → components`. No component fetches WordPress
directly; all 6 new sections' WordPress knowledge lives entirely in `homepage.ts`.

## 11. WordPress Changes Required

None required to fix the reported issues. Optional, for the user's future consideration only (not
acted on, not urgent):

- If the old site's "Tailored-solution banner" content is wanted, it needs a new ACF field —
  not created automatically.
- `certification_strip.logo`/`hero.image`'s "Image ID" Return Format works correctly with the
  Astro-side fix as-is; no change needed, but if the user standardizes all image fields to "Image
  Array" for consistency with other fields later, `resolveWPImage()` already handles that shape
  too — nothing would break either way.

## 12. SEO/AEO/GEO Verification

Unchanged — `SEO.astro`, canonical, sitemap, robots, and schema architecture were not touched.
Homepage still uses `defaultSEO()` with the sitewide default title/description (no ACF SEO fields
exist for the homepage, confirmed already in Phase 5E, re-confirmed unaffected here). Heading
hierarchy re-checked: still exactly one H1 (Hero), the 6 new sections each contribute one H2,
consistent with the rest of the page.

## 13. Accessibility

Certification Strip and Press Mentions logos use `alt=""` (decorative, redundant with adjacent
visible text) — correct practice, not an oversight. Partner Spotlight's optional image uses
`alt=""` for the same reason (purely illustrative, the heading/description carry the meaning).
Stats use a `<dl>`/`<dt class="sr-only">`/`<dd>` structure so screen readers get the value/label
relationship even though the label is visually below, not beside, the value. No heading-hierarchy
regressions.

## 14. Performance

At most 2 extra WordPress requests added (Hero image + Certification Strip logo, resolved via
`Promise.all` so they run concurrently, not serially) — `partner_spotlight.image` and all 5
`press_mentions` logos are currently empty in WordPress, so `resolveWPImage()` returns immediately
for those without an extra request. Still one primary page request; no N+1 pattern introduced.

## 15. Responsive QA

```
1920px: PASS   1440px: PASS   1024px: PASS
768px: PASS    390px: PASS    375px: PASS
```

No horizontal overflow at any breakpoint with the 6 new sections in place.

## 16. Browser QA

0 console errors, 0 failed network requests. Hero image and Certification Strip logo both load
successfully (`naturalWidth > 0`, not just present in markup). The 3 Featured Content thumbnails
initially read as not-yet-loaded in the automated check — verified this is the existing
`loading="lazy"` behavior (same non-issue already confirmed in Phase 6A: the images return HTTP 200
directly and load correctly once scrolled into view), not a regression.

## 17. Build / TypeScript / ESLint

```
Build: PASS (78 pages — page count driven by live WordPress blog post count, not this phase's changes)
TypeScript: PASS (0 errors)
ESLint: PASS (0 errors)
Format: PASS (clean)
```

## 18. Remaining Issues

None. Every objective in the brief was completed: Hero image fixed and verified end-to-end, all 6
missing sections added using real WordPress content, no fabrication, no WordPress modification, no
SEO/architecture changes, Phase 6A design system preserved and extended consistently, zero
regressions on the 10 tested inner pages.

## 19. Final Homepage Section Checklist

- [x] Hero
- [x] Hero image (now real, fixed this phase)
- [x] Certification Strip (added this phase)
- [x] Stats (added this phase)
- [x] Trust/credibility (Trust Bar)
- [x] Services
- [x] Partner Spotlight (added this phase)
- [x] Why Us (added this phase)
- [x] Audience
- [x] Process
- [x] Testimonial (added this phase)
- [x] Press Mentions (added this phase)
- [x] Featured Content
- [x] FAQ
- [x] Final CTA
- [x] Header
- [x] Footer

## 20. Recommendation for Phase 6B

The homepage is now both visually and structurally complete against the real WordPress content
model. Recommend proceeding to inner-page visual design next, using the now-complete homepage
(including the newly reusable `TitledCardGrid`/`TestimonialGrid` reuse pattern demonstrated here)
as the reference. No further homepage completeness work is blocking that phase.

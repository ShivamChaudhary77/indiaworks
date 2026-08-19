# Phase 5B — Batch 2: WordPress → Astro Dynamic Pages

Documents the WordPress → Astro integration for the 5 Batch 2 pages (Branchen overview + 4 industry
detail pages). Structural/wireframe UI only — final visual design is a later phase. Extends the
Batch 1 architecture (`docs/phase-5a-batch-1.md`); no parallel architecture was created.

## 1. Page mapping

| WordPress ID | Slug               | Astro URL                     |
| ------------ | ------------------ | ----------------------------- |
| 4088         | `branchen`         | `/branchen/`                  |
| 4113         | `gesundheitswesen` | `/branchen/gesundheitswesen/` |
| 4111         | `gastgewerbe`      | `/branchen/gastgewerbe/`      |
| 4090         | `verkehr-logistik` | `/branchen/verkehr-logistik/` |
| 4100         | `handwerk`         | `/branchen/handwerk/`         |

Centralized in `src/config/pages.ts` as `batch2Pages`, alongside the existing `batch1Pages`.

## 2. API Verification

Verified live before writing any code — Batch 1's collision bug was **not** assumed fixed:

| Page               | WP ID | Endpoint      | HTTP | ACF                                                                             |
| ------------------ | ----- | ------------- | ---- | ------------------------------------------------------------------------------- |
| Branchen           | 4088  | `/pages/4088` | 200  | PASS — own group only (`hero`, `industries`, `why_us`, `final_cta`)             |
| Gesundheitswesen   | 4113  | `/pages/4113` | 200  | PASS — own group only (`hero`, `roles`, `process`, `testimonials`, `final_cta`) |
| Gastgewerbe        | 4111  | `/pages/4111` | 200  | PASS — same shape                                                               |
| Verkehr & Logistik | 4090  | `/pages/4090` | 200  | PASS — same shape                                                               |
| Handwerk           | 4100  | `/pages/4100` | 200  | PASS — same shape                                                               |

**The Phase 5A.1 location-rule fix is confirmed working** for these 5 groups: each page now
returns only its own group's fields (10-11 top-level ACF keys, down from all 38 seen in Batch 1),
and cross-page content comparison confirms real, correct, page-specific data everywhere — e.g.
`hero.heading` now differs correctly per page (previously identical on every page), and each
industry page's own `field_{prefix}_hero_*` keys are present (previously only the "winning"
group's keys existed anywhere). Spot-checked against the real Phase 4D defaults for exact-text
confirmation, not just presence.

**One minor residual observation** (not blocking, not used by these 5 pages): all 5 pages also
return `company_description`, `benefits`, `open_positions`, `contact_info`, `location`, `form_intro`
— these belong to the Jobs and Contact ACF groups (not yet built as pages), suggesting those two
groups' location rules may still be unrestricted. Harmless here since none of the Batch 2 models
read those fields, but worth fixing before the Jobs/Contact pages are built in a future batch.

## 3. ACF Mapping

| Page                                                     | ACF Field (live, own group)                                 | Astro Field    | Component               | Status                                                                                     |
| -------------------------------------------------------- | ----------------------------------------------------------- | -------------- | ----------------------- | ------------------------------------------------------------------------------------------ |
| Branchen                                                 | `hero.*`                                                    | `hero`         | `PageHero.astro`        | PASS                                                                                       |
| Branchen                                                 | `industries.heading` + `item_1..4.{title,description,link}` | `industries`   | `LinkCardGrid.astro`    | PASS — all 4 real, dynamic links to the other 4 Batch 2 pages                              |
| Branchen                                                 | `why_us.*`                                                  | `whyUs`        | `TextList.astro`        | PASS                                                                                       |
| Branchen                                                 | `final_cta.*`                                               | `finalCta`     | `CTASection.astro`      | PASS                                                                                       |
| Gesundheitswesen/Gastgewerbe/Verkehr & Logistik/Handwerk | `hero.{heading,tagline,description,cta}`                    | `hero`         | `PageHero.astro`        | PASS (note: `tagline`, not `subheading` as in Batch 1 — see §6)                            |
| "                                                        | `roles.{heading,intro,item_1..4,cta}`                       | `roles`        | `TitledCardGrid.astro`  | PASS                                                                                       |
| "                                                        | `process.{heading,subheading,item_1..4,cta}`                | `process`      | `TitledCardGrid.astro`  | PASS — simple 4-step shape, not the detailed 6-step-with-bullets Process page from Batch 1 |
| "                                                        | `testimonials.item_1..4.{quote,name,role,employer}`         | `testimonials` | `TestimonialGrid.astro` | PASS — filtered to non-empty entries only                                                  |
| "                                                        | `final_cta.*`                                               | `finalCta`     | `CTASection.astro`      | PASS                                                                                       |

## 4. Components Reused

All from Batch 1, unchanged in behavior:

- `PageHero.astro`, `TitledCardGrid.astro`, `TextList.astro`, `TestimonialGrid.astro`,
  `CTASection.astro` (existing, extended in Batch 1) — used exactly as before.
- `LinkCardGrid.astro` — reused for Branchen's industry cards with one small, backward-compatible
  extension (see §5).
- `Breadcrumbs.astro`, `Section.astro`, `Container.astro`, `Heading.astro`, `Text.astro`,
  `BaseLayout.astro`, `Header.astro`, `Footer.astro` — all existing, untouched.
- `src/lib/wordpress/pages.ts`'s `pick()`/`pickStr()`/`pickCta()` etc. helpers — reused as-is (they
  already prefer the field-key-prefixed value and fall back to the plain name, which now resolves
  cleanly via the plain name for every Batch 2 field since there's no more competing group).

## 5. New/Changed Components

**No new components were created.** One existing component was extended:

- **`LinkCardGrid.astro`**: `heading1` changed from required to optional (`LinkCardGridContent.heading1?: string`).
  Branchen's "Industries" section has only one heading (unlike For Companies' "Solutions" section,
  which has two — a caption + an H2). Rather than duplicate the component for a one-heading variant,
  the existing one now skips the caption line when `heading1` is omitted. Backward compatible — For
  Companies' usage (Batch 1) is untouched and still passes both headings.

No genuinely new content shape was found in this batch — every section matched an existing Batch 1
component.

## 6. Industry-Page Architecture

The 4 industry detail pages (Gesundheitswesen, Gastgewerbe, Verkehr & Logistik, Handwerk) were
confirmed **structurally identical** via direct live-API comparison: same 5 top-level fields
(`hero`, `roles`, `process`, `testimonials`, `final_cta`), same sub-field shapes, same item counts
(4 roles, 4 process steps, 4 testimonial slots). One shared type (`IndustryDetailPage`,
`src/types/pages.ts`) and one shared fetcher (`fetchIndustryDetailPage()`,
`src/lib/wordpress/pages.ts`) serve all 4 — the 4 route files (`src/pages/branchen/*.astro`) are
thin, near-identical wiring only (matching the brief's explicit §20 file list), with all shared
logic already deduplicated in the adapter.

One real, minor structural difference from Batch 1: these pages' Hero uses a field named `tagline`
(not `subheading`, as in every Batch 1 page). `normalizeHero()` was extended with an optional
`subheadingPlainKey` parameter (defaults to `'subheading'`, passed as `'tagline'` for these 4
pages) rather than assuming the Batch 1 field name — confirmed against the live response before
writing this, not guessed.

`process` on these 4 pages is the **simple** 4-step shape (title + description only) and reuses
`TitledCardGrid.astro` — it is intentionally NOT the same component as Batch 1's detailed 6-step
Process page (`ProcessStepsDetailed.astro`, which requires a 3-bullet sub-list per step). Forcing
them together would have violated the "don't over-generalize different structures" rule the Batch 1
docs already established for this exact distinction.

Branchen itself is architecturally different from the 4 detail pages (confirmed via §14's
instruction to treat it as an index page) — it has no `roles`/`process`/`testimonials`, and its
`industries` field is the **single source of truth** for the 4 cross-links to the detail pages
(real URLs from WordPress, not hardcoded — verified: `/branchen/gastgewerbe/`,
`/branchen/gesundheitswesen/`, `/branchen/verkehr-logistik/`, `/branchen/handwerk/` all present and
correct in the built HTML).

## 7. Data Flow

```
WordPress Page (4088/4113/4111/4090/4100)
  → GET /wp-json/wp/v2/pages/{id}      (src/lib/wordpress/client.ts, existing, unchanged)
  → raw ACF object                      (src/types/wordpress.ts: WPBatchPage, reused from Batch 1)
  → getBranchenPage() / fetchIndustryDetailPage()   (src/lib/wordpress/pages.ts)
  → typed page model                    (BranchenPage / IndustryDetailPage, src/types/pages.ts)
  → Astro route                         (src/pages/branchen/*.astro)
  → shared components                   (src/components/pages/*.astro, all reused from Batch 1)
```

One WordPress request per page. No component has any WordPress-specific knowledge.

## 8. Content Completeness

| Field                                            | Rendered?         | Notes                                                                                                                                                                                                        |
| ------------------------------------------------ | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| All Hero fields (5 pages)                        | YES               | Real, distinct content per page                                                                                                                                                                              |
| Branchen `industries` (4 items)                  | YES               | Dynamic count (currently 4) — not hardcoded; would render 5 if WordPress had 5                                                                                                                               |
| Branchen `why_us` (4 items)                      | YES               |                                                                                                                                                                                                              |
| Roles/Process (4 industry pages, 4 items each)   | YES               |                                                                                                                                                                                                              |
| Testimonials — Gesundheitswesen (1 of 4 slots)   | YES               | Empty slots correctly filtered out, not rendered blank                                                                                                                                                       |
| Testimonials — Gastgewerbe (0 of 4 slots)        | Correctly omitted | No testimonial content exists in WordPress for this page yet (same gap flagged in Phase 4D — the extracted content for this page was unreliable and deliberately left empty rather than risk misattribution) |
| Testimonials — Verkehr & Logistik (1 of 4 slots) | YES               |                                                                                                                                                                                                              |
| Testimonials — Handwerk (4 of 4 slots)           | YES               |                                                                                                                                                                                                              |
| Final CTA (all 5 pages)                          | YES               | Real heading/subheading/description/CTA, working URL (`/kontakt/`) — no empty-URL gap like Why IndiaWorks had in Batch 1                                                                                     |

No field was silently dropped. The only non-rendered content (Gastgewerbe testimonial) reflects a
genuine, already-documented WordPress content gap, not an Astro limitation.

## 9. Manual WordPress Requirements

None blocking. Optional cleanup: restrict the Jobs and Contact ACF groups' location rules (see §2)
before those pages are built in a future batch, and add a real Gastgewerbe testimonial when
available.

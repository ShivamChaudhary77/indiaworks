# Phase 5C — Batch 3: Team & Locations, Press, Jobs, Contact

Documents the WordPress → Astro integration for the 4 Batch 3 pages. Structural/wireframe UI only.
Extends the Batch 1/2 architecture (`docs/phase-5a-batch-1.md`, `docs/phase-5b-batch-2.md`); no
parallel architecture was created. WordPress was not modified in any way during this phase.

## 1. Page mapping

| WordPress ID | Slug             | Astro URL                   |
| ------------ | ---------------- | --------------------------- |
| 4094         | `team-standorte` | `/uber-uns/team-standorte/` |
| 4106         | `presse`         | `/uber-uns/presse/`         |
| 4108         | `jobs`           | `/uber-uns/jobs/`           |
| 4117         | `kontakt`        | `/kontakt/`                 |

Centralized in `src/config/pages.ts` as `batch3Pages`.

**`/uber-uns/` exists in WordPress**: Page ID **4092**, title "About Us", status `publish`,
confirmed via `GET /wp-json/wp/v2/pages?slug=uber-uns`. Per the brief's explicit scope, it is
**not** part of this batch and was **not implemented** — no Astro route was created for it. The
breadcrumbs on the 3 `/uber-uns/*` pages in this batch still show an "Über uns" parent crumb
(matching the brief's expected hierarchy in §25), but that link currently points to a route that
doesn't exist yet and will 404 until `/uber-uns/` itself is built in a future batch — documented
here rather than worked around with a fake route.

## 2. API Verification

| Page             | WP ID | Endpoint      | HTTP | ACF                                                                                                                                                           |
| ---------------- | ----- | ------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Team & Standorte | 4094  | `/pages/4094` | 200  | PASS — own group only (`hero`, `leadership_intro`, `founders`, `team`, `advisory_board`, `locations`, `final_cta`), plus harmless Jobs/Contact noise (see §3) |
| Presse           | 4106  | `/pages/4106` | 200  | PASS — own group only (`hero`, `featured_item`, `press_list`, `press_contact`), plus the same harmless noise                                                  |
| Jobs             | 4108  | `/pages/4108` | 200  | PASS for its own fields, **except Hero — see §3**                                                                                                             |
| Kontakt          | 4117  | `/pages/4117` | 200  | PASS for its own fields, **except Hero — see §3**                                                                                                             |

## 3. ACF Location Verification

Explicitly re-checked before implementation, per the brief's instruction not to assume Batch 2's
flagged residual observation was fixed:

| Group            | Expected scope | Actual scope                                                         | Correct?  |
| ---------------- | -------------- | -------------------------------------------------------------------- | --------- |
| Team & Standorte | Page 4094 only | Page 4094 only (confirmed — no other page returns `field_tl_*` data) | ✅ Yes    |
| Presse           | Page 4106 only | Page 4106 only (confirmed)                                           | ✅ Yes    |
| Jobs             | Page 4108 only | **Still attached to both 4108 and 4117**                             | ❌ **No** |
| Contact          | Page 4117 only | **Still attached to both 4108 and 4117**                             | ❌ **No** |

**This confirms and sharpens Batch 2's flagged observation into a concrete bug**: Jobs and Contact
both define a field named `hero`. With both groups still attached to both pages, WordPress can only
resolve one winning `hero` definition system-wide — confirmed empirically: **Page 4117 (Kontakt)'s
`hero` field returns Page 4108 (Jobs)'s exact Hero content** ("Karriere machen bei IndiaWorks..."),
not its own. Kontakt's own Hero (`field_ct_hero_*`) was checked for directly and is **completely
absent** — same failure mode as Batch 1's `hero`/`final_cta` collision (not hidden behind noise,
genuinely never saved anywhere retrievable). Every other field on both pages (`contact_info`,
`location`, `form_intro`, `company_description`, `benefits`, `open_positions`) has a unique enough
name that it resolves correctly regardless — confirmed by comparing values, not just presence.

**Per the brief's explicit instruction, WordPress was NOT modified.** This is reported, not fixed.
**Recommended fix** (for the user to apply manually): restrict the Jobs field group's location rule
to Page 4108 only, and the Contact field group's location rule to Page 4117 only, in **Custom
Fields → Field Groups**. Once done, Kontakt's own Hero content should resolve immediately — the
adapter already prefers the page's own field key with zero code changes needed (same self-healing
design as every prior batch).

## 4. Page Implementation

| Page             | Route                       | Sections rendered                                                                                               | Status                                                                         |
| ---------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Team & Standorte | `/uber-uns/team-standorte/` | Hero, Founders (2), Team (10), Advisory Board (5), Locations (7), Final CTA                                     | Fully dynamic, all real content                                                |
| Presse           | `/uber-uns/presse/`         | Hero, Featured Item, Press List (9), Press Contact                                                              | Fully dynamic, all real content                                                |
| Jobs             | `/uber-uns/jobs/`           | Hero, Company Description (2 paragraphs + office location), Benefits (4), Open Positions (4) + no-openings text | Fully dynamic, all real content (including a real self-contradiction — see §8) |
| Kontakt          | `/kontakt/`                 | Hero*, Contact Info, Location, Form Intro (text only, no functional form)                                       | Dynamic; Hero uses WordPress-title fallback (see §3)                           |

\* Kontakt's Hero heading falls back to the real WordPress page title ("Contact") rather than the
real German heading, which is currently unretrievable — see §3.

## 5. ACF Mapping

| Page             | ACF Field (live)                                                  | Astro Field                            | Component                    | Status                                                                                          |
| ---------------- | ----------------------------------------------------------------- | -------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------- |
| Team & Standorte | `hero.{heading,subheading,intro}`                                 | `hero`                                 | `PageHero.astro`             | PASS (note: `intro`, not `description` — see §6)                                                |
| "                | `leadership_intro.text` + `founders.{heading,item_1,item_2}`      | `founders`                             | `PersonGrid.astro`           | PASS — leadership_intro folded in as the section's intro text                                   |
| "                | `team.{heading,item_1..10}`                                       | `team`                                 | `PersonGrid.astro`           | PASS — 10 of 10 real people; `photo` is `null` for all (no images uploaded yet, not fabricated) |
| "                | `advisory_board.{heading,intro,item_1..5}`                        | `advisoryBoard`                        | `PersonGrid.astro`           | PASS                                                                                            |
| "                | `locations.{heading,item_1..7}`                                   | `locations`                            | `LocationList.astro`         | PASS — 7 of 7 cities; `address` empty for all (matches Phase 4D's known gap, not fabricated)    |
| "                | `final_cta.*`                                                     | `finalCta`                             | `CTASection.astro`           | PASS                                                                                            |
| Presse           | `hero.*`                                                          | `hero`                                 | `PageHero.astro`             | PASS                                                                                            |
| "                | `featured_item.{title,description,cta_label,cta_url}`             | `featuredItem`                         | `IntroSection.astro`         | PASS — reused `IntroSectionContent` shape directly, no new component needed                     |
| "                | `press_list.{heading,item_1..9}`                                  | `pressList`                            | `PressList.astro` (new)      | PASS — all 9 real articles                                                                      |
| "                | `press_contact.*`                                                 | `pressContact`                         | `ContactDetails.astro` (new) | PASS                                                                                            |
| Jobs             | `hero.*`                                                          | `hero`                                 | `PageHero.astro`             | PASS                                                                                            |
| "                | `company_description.{paragraph_1,paragraph_2,office_location}`   | `companyDescription`, `officeLocation` | inline `<Text>` in route     | PASS                                                                                            |
| "                | `benefits.{heading,item_1..4}`                                    | `benefits`                             | `TitledCardGrid.astro`       | PASS — reused directly, identical shape to Batch 1/2                                            |
| "                | `open_positions.{heading,item_1..4,no_openings,no_openings_text}` | `openPositions`                        | `JobList.astro` (new)        | PASS — both the 4 real listings AND the "no openings" text render (see §8)                      |
| Kontakt          | `hero.*`                                                          | `hero`                                 | `PageHero.astro`             | **Fallback — see §3**                                                                           |
| "                | `contact_info.{heading,email,phone}`                              | `contactInfo`                          | `ContactDetails.astro` (new) | PASS (email itself empty in WordPress — see §8)                                                 |
| "                | `location.{heading,address,map_link,hours}`                       | `location`                             | `ContactDetails.astro`       | PASS                                                                                            |
| "                | `form_intro.{title,subtitle}`                                     | `formIntro`                            | inline in route              | PASS — text only, no functional form built (per explicit instruction)                           |

## 6. Reusable Components

- `PageHero.astro`, `TitledCardGrid.astro`, `IntroSection.astro`, `CTASection.astro`, `Breadcrumbs.astro` —
  reused unchanged.
- `normalizeHero()` (`src/lib/wordpress/pages.ts`) extended with a second optional plain-key
  parameter (`descriptionPlainKey`, defaults `'description'`) alongside Batch 2's `subheadingPlainKey` —
  Team's Hero uses a field named `intro` instead of `description`, confirmed live before coding,
  not assumed.

## 7. New Components

Created only where the live ACF structure introduced a genuinely new shape not covered by Batch 1/2:

- **`PersonGrid.astro`** — name/role/bio(+optional LinkedIn, +optional photo) cards. One component
  serves Founders, Team, and Advisory Board (all three are the same real-world "person card"
  concept; only which optional fields are populated differs, which the component already handles
  gracefully — no empty LinkedIn/photo slots rendered when absent).
- **`LocationList.astro`** — a lightweight city list. Deliberately NOT built on `TitledCardGrid`
  (which requires both a title AND description per item) since every location's `address` field is
  currently empty — forcing that reuse would have silently dropped all 7 cities.
- **`PressList.astro`** — date + title + excerpt + link cards. The `date` field makes this a
  distinct shape from every existing card component.
- **`JobList.astro`** — a simple linked list of job titles + an optional "no openings" fallback
  line. `open_positions` links are plain strings (`"/uber-uns/jobs/head-of-sales/"`), not full
  Link objects — a genuinely different shape from every CTA-based component so far.
- **`ContactDetails.astro`** — a heading + labeled rows (optionally links). Reused for Kontakt's
  two info sections AND Presse's press-contact card — confirmed those three are the same real
  shape (a small set of labeled facts) before reusing, not forced.

No `DynamicSection.astro`-style catch-all was created.

## 8. Content Completeness

| Field                                                           | Rendered?                                  | Notes                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| All Team & Standorte fields                                     | YES                                        | 17 people total (2 founders + 10 team + 5 advisory board) rendered correctly                                                                                                                                                                                                                                     |
| All Presse fields                                               | YES                                        |                                                                                                                                                                                                                                                                                                                  |
| Jobs: 4 listings + "no openings" text                           | YES, both                                  | **Real self-contradiction in WordPress**, already flagged in Phase 4D — 4 real job listings render immediately above "Aktuell haben wir keine offenen Stellen zu besetzen." Rendered exactly as WordPress has it, not resolved one way or the other — the client needs to confirm the true current hiring state. |
| Kontakt Hero                                                    | Fallback only                              | See §3 — real content exists in WordPress conceptually but is currently unretrievable due to the Jobs/Contact collision                                                                                                                                                                                          |
| Kontakt `contact_info.email`                                    | Not rendered                               | Empty in WordPress (flagged already in Phase 4D — the live site only ever had a "send email" button, no visible address)                                                                                                                                                                                         |
| Team member/founder `photo` fields                              | Not rendered                               | `null` for all 12 people with a photo slot — no images uploaded to WordPress yet, not fabricated                                                                                                                                                                                                                 |
| Location `address` fields                                       | Not rendered                               | Empty for all 7 cities — same known Phase 4D gap                                                                                                                                                                                                                                                                 |
| Job listing detail pages (e.g. `/uber-uns/jobs/head-of-sales/`) | Links point to them, pages don't exist yet | Real URLs preserved from WordPress as-is (not invented), but these sub-pages are out of scope for all batches so far — clicking a job listing will currently 404. Flagged, not worked around.                                                                                                                    |

No field was silently dropped.

## 9. WordPress Mapping Status

Explicit summary requested by the brief:

- **Team & Standorte**: ✅ correctly scoped to Page 4094 only.
- **Presse**: ✅ correctly scoped to Page 4106 only.
- **Jobs**: ❌ still attached to both Page 4108 and Page 4117 — needs a manual location-rule fix.
- **Contact**: ❌ still attached to both Page 4108 and Page 4117 — needs a manual location-rule fix.

## 10. Testing

```
Build: PASS (76 pages, includes all 4 Batch 3 routes at the exact required URLs)
TypeScript: PASS (0 errors)
ESLint: PASS
Format: PASS
API: PASS (all 4 endpoints verified live; the Jobs/Contact Hero gap is a content-correctness
      finding, not a fetch failure)
Browser: PASS (0 console errors, 0 failed requests, 0 broken images across all 4 pages)
```

## 11. Responsive QA

```
1920px: PASS   1440px: PASS   1024px: PASS
768px: PASS    390px: PASS    375px: PASS
```

## 12. Issues

- **Blocking-for-one-field (WordPress-side, not fixed here)**: Jobs and Contact ACF groups' location
  rules are still unrestricted, causing Kontakt's own Hero content to be unretrievable — see §3 for
  the exact fix.
- `/uber-uns/` exists (Page ID 4092) but is out of scope — the "Über uns" breadcrumb link on all 3
  `/uber-uns/*` pages in this batch currently 404s until that page is built.
- Job listing detail sub-pages don't exist yet — `JobList.astro` links to real WordPress-provided
  URLs that currently 404.
- Kontakt's `contact_info.email` and all team/founder photos and location addresses are genuinely
  empty in WordPress (pre-existing Phase 4D gaps, not new).

## 13. Design Debt

Same baseline as Batch 1/2 — existing Phase 4A design-system primitives only. No typography/spacing
polish, no hover-state refinement beyond what `Card`'s existing `hoverable` prop already provides,
no image treatment (no real images exist in WordPress yet for any person or location in this
batch). The Kontakt page's form section is explicitly a structural placeholder (heading + intro
text only) — no form fields, no submission handling, per the brief's explicit instruction not to
invent a backend form/API this phase.

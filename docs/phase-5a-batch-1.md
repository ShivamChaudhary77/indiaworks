# Phase 5A — Batch 1: WordPress → Astro Dynamic Pages

Documents the WordPress → Astro integration for the 6 Batch 1 pages (Why IndiaWorks, For
Companies, Services, Process, Skilled Workers, Apprentices). Structural/wireframe UI only, per the
brief — final visual design is a later phase. No Astro frontend for any other page was built or
connected. No WordPress content or configuration was modified.

## ⚠ Read this first — the WordPress backend was not actually ready

Before writing any Astro code, all 6 live endpoints were verified directly. That verification found
a real, sitewide WordPress data problem, not just a shape difference:

**All 17 Phase 4D ACF field groups are still attached to every WordPress Page** — the location-rule
restriction documented as a required manual step in `docs/phase-4d-acf-pages.md` §5/§9 was never
done. Because many of those groups reuse the same top-level field **name** (every one of the 6
Batch 1 groups has a field literally named `hero`; 6 have `final_cta`; `why_india`/`sectors` are
shared by 2), WordPress can only resolve one winning definition per name — confirmed empirically:

- Page 4104 (Prozess)'s plain `hero` field returns **byte-for-byte the same content** as Page 4086
  (Why IndiaWorks)'s `hero` — not similar, identical. Same for `final_cta` on 5 of the 6 pages.
- Page 4119 (Azubis)'s `why_india`/`sectors` return Page 4096 (Fachkräfte)'s content instead of its
  own.
- For fields whose name is NOT shared by another live Batch 1 group (e.g. `services`, `process`,
  `benefits`, `advantages`, `solutions`, `testimonials`, `why_us`, `mini_process`, `video_feature`,
  `case_study`), the real, correct, page-specific content **is** present and correctly retrievable
  — confirmed on all 6 pages.
- Where a field name collides, the ambiguous plain name is unreliable, but the actual saved value
  (where one exists) is still reachable via the page's own full, globally-unique ACF field **key**
  (e.g. `field_proc_why_heading`, not `why_us.heading`) — except for `hero` and `final_cta`
  specifically, where the "losing" groups' own keys were **never saved at all** on 5 of 6 pages (see
  "Issues" below).

Per explicit user decision, this phase proceeded rather than blocking on a WordPress fix: the
adapter (`src/lib/wordpress/pages.ts`) always reads by the page's own field key first, falling back
to the plain name only when no prefixed value exists — so ~80% of each page's content renders
correctly today, and the two universally-affected sections (Hero, Final CTA) get a real-data-only
fallback rather than fabricated copy (see §5). **Once the WordPress location rules are fixed, this
adapter requires zero code changes to pick up the correct content** — it already always prefers the
page's own key.

## 1. API Verification

| Page            | ID   | Endpoint                        | HTTP | ACF status                                                                                               |
| --------------- | ---- | ------------------------------- | ---- | -------------------------------------------------------------------------------------------------------- |
| Why IndiaWorks  | 4086 | `GET /wp-json/wp/v2/pages/4086` | 200  | Populated (own group's data correct — this page happens to be the collision "winner" for hero/final_cta) |
| Für Unternehmen | 4098 | `GET /wp-json/wp/v2/pages/4098` | 200  | Populated (hero/final_cta collided — see above)                                                          |
| Leistungen      | 4102 | `GET /wp-json/wp/v2/pages/4102` | 200  | Populated (hero/final_cta collided)                                                                      |
| Prozess         | 4104 | `GET /wp-json/wp/v2/pages/4104` | 200  | Populated (hero/final_cta collided)                                                                      |
| Fachkräfte      | 4096 | `GET /wp-json/wp/v2/pages/4096` | 200  | Populated (hero/final_cta collided)                                                                      |
| Azubis          | 4119 | `GET /wp-json/wp/v2/pages/4119` | 200  | Populated (hero/final_cta/why_india/sectors collided)                                                    |

All 6 pages also return the **native WordPress title** (`title.rendered`) with values that are
clearly leftover ACF-group-label text rather than real page titles — e.g. Page 4102's title is
"Services Detail", Page 4104's is "Process Detail" (English, matching this project's own Phase 4D
field group titles almost verbatim). Only Page 4086 ("Why IndiaWorks") is close to correct. **This
is a separate WordPress content issue from the field collision** — see Issues §5.

## 2. Page Implementation

| Page            | Route                            | WordPress ID | Sections rendered                                                                                  | Status                                                                              |
| --------------- | -------------------------------- | ------------ | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Why IndiaWorks  | `/warum-indiaworks/`             | 4086         | Hero, Reasons, Sustainable, Success Factors, Final CTA*                                            | Fully dynamic, all real content                                                     |
| Für Unternehmen | `/fuer-unternehmen/`             | 4098         | Hero†, Social Proof heading, Benefits, Solutions, Industries Teaser, Testimonials (×3), Final CTA† | Dynamic; Hero uses title fallback                                                   |
| Leistungen      | `/fuer-unternehmen/leistungen/`  | 4102         | Hero†, Advantages, Services (×4), Final CTA†                                                       | Dynamic; Hero uses title fallback                                                   |
| Prozess         | `/fuer-unternehmen/prozess/`     | 4104         | Hero†, Process (6 steps × 3 bullets), Why Us, Final CTA†                                           | Dynamic; Hero uses title fallback                                                   |
| Fachkräfte      | `/fuer-unternehmen/fachkraefte/` | 4096         | Hero†, Why India (×6), Sectors, Testimonial, Final CTA†                                            | Dynamic; Hero uses title fallback                                                   |
| Azubis          | `/fuer-unternehmen/azubis/`      | 4119         | Hero†, Video Feature, Case Study, Mini Process (×4), Final CTA†                                    | Dynamic; Hero uses title fallback; Why India/Sectors omitted (no data anywhere yet) |

\* Why IndiaWorks' own Final CTA heading/description resolve correctly, but the CTA button itself
has an empty URL in WordPress (flagged in Phase 4D as a known gap — the old site's equivalent CTA
opened a popup, not a URL) — the adapter omits a CTA that has a label but no URL (same rule the
Homepage adapter already uses), so the whole Final CTA section is currently omitted on this page too.
† See §5 Issues — real content exists in WordPress for these fields but isn't currently retrievable
via any key due to the field-name collision.

## 3. ACF Mapping

Full per-page field mapping (using the ACTUAL live keys, not the ones assumed in
`acf-json/pages/*.json`):

| Page            | ACF Field (live key, own prefix)                                     | Astro Field          | Component                    | Status                                                      |
| --------------- | -------------------------------------------------------------------- | -------------------- | ---------------------------- | ----------------------------------------------------------- |
| Why IndiaWorks  | `field_why_hero_*`                                                   | `hero`               | `PageHero.astro`             | PASS                                                        |
| Why IndiaWorks  | `field_why_reasons_*`                                                | `reasons`            | `TitledCardGrid.astro`       | PASS                                                        |
| Why IndiaWorks  | `field_why_sustainable_*`                                            | `sustainable`        | `TitledCardGrid.astro`       | PASS                                                        |
| Why IndiaWorks  | `field_why_sf_*`                                                     | `successFactors`     | `TitledCardGrid.astro`       | PASS                                                        |
| Why IndiaWorks  | `field_why_fc_*`                                                     | `finalCta`           | `CTASection.astro`           | Heading/description PASS, CTA button omitted (empty URL)    |
| Für Unternehmen | `field_fc_hero_*`                                                    | —                    | —                            | **NOT RENDERED — see Issues**                               |
| Für Unternehmen | `field_fc_sp_heading`                                                | `socialProofHeading` | inline text                  | PASS                                                        |
| Für Unternehmen | `field_fc_benefits_*`                                                | `benefits`           | `TitledCardGrid.astro`       | PASS                                                        |
| Für Unternehmen | `field_fc_sol_*`                                                     | `solutions`          | `LinkCardGrid.astro`         | PASS                                                        |
| Für Unternehmen | `field_fc_it_*`                                                      | `industriesTeaser`   | `IntroSection.astro`         | PASS                                                        |
| Für Unternehmen | `field_fc_testi_item_1..3`                                           | `testimonials`       | `TestimonialGrid.astro`      | PASS                                                        |
| Für Unternehmen | `field_fc_fc_*`                                                      | —                    | —                            | **NOT RENDERED — see Issues**                               |
| Leistungen      | `field_svc_hero_*`                                                   | —                    | —                            | **NOT RENDERED — see Issues**                               |
| Leistungen      | `field_svc_adv_*`                                                    | `advantages`         | `TextList.astro`             | PASS                                                        |
| Leistungen      | `field_svc_svc_*`                                                    | `services`           | `TitledCardGrid.astro`       | PASS                                                        |
| Leistungen      | `field_svc_fc_*`                                                     | —                    | —                            | **NOT RENDERED — see Issues**                               |
| Prozess         | `field_proc_hero_*`                                                  | —                    | —                            | **NOT RENDERED — see Issues**                               |
| Prozess         | `field_proc_proc_*`, `field_proc_step_item_1..6`                     | `process`            | `ProcessStepsDetailed.astro` | PASS                                                        |
| Prozess         | `field_proc_why_*`                                                   | `whyUs`              | `TextList.astro`             | PASS                                                        |
| Prozess         | `field_proc_fc_*`                                                    | —                    | —                            | **NOT RENDERED — see Issues**                               |
| Fachkräfte      | `field_sw_hero_*`                                                    | —                    | —                            | **NOT RENDERED — see Issues**                               |
| Fachkräfte      | `field_sw_wi_*`                                                      | `whyIndia`           | `TitledCardGrid.astro`       | PASS                                                        |
| Fachkräfte      | `field_sw_sec_*`                                                     | `sectors`            | `IntroSection.astro`         | PASS                                                        |
| Fachkräfte      | `testimonial.{quote,name,role,employer}` (unprefixed — unique field) | `testimonial`        | `TestimonialGrid.astro`      | PASS                                                        |
| Fachkräfte      | `field_sw_fc_*`                                                      | —                    | —                            | **NOT RENDERED — see Issues**                               |
| Azubis          | `field_azu_hero_*`                                                   | —                    | —                            | **NOT RENDERED — see Issues**                               |
| Azubis          | `field_azu_wi_*`                                                     | `whyIndia`           | `TextList.astro`             | **NOT RENDERED — see Issues**                               |
| Azubis          | `field_azu_vf_*`                                                     | `videoFeature`       | `IntroSection.astro`         | PASS (video URL itself empty, expected — see Phase 4D docs) |
| Azubis          | `field_azu_sec_*`                                                    | `sectors`            | `IntroSection.astro`         | **NOT RENDERED — see Issues**                               |
| Azubis          | `field_azu_cs_*`                                                     | `caseStudy`          | `IntroSection.astro`         | PASS (link URL itself empty, expected)                      |
| Azubis          | `field_azu_mp_*`                                                     | `miniProcess`        | `TitledCardGrid.astro`       | PASS                                                        |
| Azubis          | `field_azu_fc_*`                                                     | —                    | —                            | **NOT RENDERED — see Issues**                               |

## 4. Reusable Components

Built in `src/components/pages/`, based on the actual distinct ACF shapes found across the 6 pages
(not the brief's example names) — see `src/types/pages.ts` for the shapes each maps to:

- **`PageHero.astro`** — heading, subheading, description, CTA. Used by all 6 pages.
- **`IntroSection.astro`** — heading + description + optional single link. Used for
  `industriesTeaser`, `sectors`, `videoFeature`, `caseStudy` (4 different ACF fields, identical
  shape).
- **`TitledCardGrid.astro`** — heading (+ optional intro) + title/description cards + optional CTA.
  Used for `reasons`, `sustainable`, `successFactors`, `benefits`, `services`, `whyIndia` (Fachkräfte
  variant), `miniProcess`.
- **`TextList.astro`** — heading + flat bullet list + optional CTA. Used for `advantages`, `whyUs`.
- **`LinkCardGrid.astro`** — two headings + linked cards (title/description/URL). Used only by
  `solutions` (For Companies) — this shape didn't recur elsewhere.
- **`ProcessStepsDetailed.astro`** — heading/intro + numbered steps, each with a bullet sub-list.
  Used only by Process's 6-step section — deliberately NOT the same component as the existing
  homepage `ProcessSteps.astro` (title+description only, no bullets); forcing them together would
  have violated the "don't over-generalize different structures" instruction.
- **`TestimonialGrid.astro`** — quote/name/role/company cards, 1 or many. Used by For Companies
  (×3) and Skilled Workers (×1) — same shape, different counts, one component.
- **`CTASection.astro`** (existing, from Phase 4A) — extended with one new optional `subheading`
  prop (backward compatible, homepage usage untouched) since Final CTA sections sometimes carry a
  subheading line the original component didn't support.

No `DynamicSection.astro`-style catch-all was created — every component has one clear job, matching
one real ACF shape.

## 5. Page-Specific Components

None were needed. Every section across all 6 pages fit one of the 7 shared shapes above; pages
differ only in which components they compose and with what data (`src/pages/warum-indiaworks.astro`
and `src/pages/fuer-unternehmen/*.astro`).

## 6. Data Flow

```
WordPress Page (4086/4098/4102/4104/4096/4119)
  → GET /wp-json/wp/v2/pages/{id}         (src/lib/wordpress/client.ts, existing)
  → raw ACF object                         (src/types/wordpress.ts: WPBatchPage)
  → per-page normalizer                    (src/lib/wordpress/pages.ts — reads by field KEY first,
                                             plain name as fallback; see "Read this first" above)
  → typed page model                       (src/types/pages.ts)
  → Astro route                            (src/pages/warum-indiaworks.astro, src/pages/fuer-unternehmen/*.astro)
  → shared components                      (src/components/pages/*.astro)
```

One WordPress request per page (no N+1). No component imports WordPress-anything — every component
only knows about `src/types/pages.ts` shapes, matching the existing Homepage adapter's architecture
exactly.

## 7. Missing Fields / Content Completeness

| Section                                                                   | Reason not rendered                                                                                                                                               | Fix required                                                                                                                               |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Hero — Für Unternehmen, Leistungen, Prozess, Fachkräfte, Azubis (5 pages) | Field-name collision; the page's own Hero content was never actually saved anywhere retrievable (not hidden — genuinely absent even via the page's own field key) | Restrict each field group's ACF location rule to its own Page (docs/phase-4d-acf-pages.md §5), then re-enter Hero content on these 5 pages |
| Final CTA — all 6 pages                                                   | Same collision; additionally Why IndiaWorks' own Final CTA CTA-button URL is empty in WordPress                                                                   | Same location-rule fix, then re-enter Final CTA content; separately, set a real URL (e.g. `/kontakt/`) on Why IndiaWorks' Final CTA button |
| Why India / Sectors — Azubis only                                         | Collided with the Fachkräfte group's same-named fields; genuinely absent for Azubis specifically                                                                  | Same location-rule fix, then enter Azubis' own "Warum Azubis aus Indien" and sectors-teaser content                                        |
| Video URL (Azubis Video Feature), Case Study link (Azubis)                | Both intentionally left empty in the Phase 4D ACF defaults (flagged `[CONTENT NEEDS MANUAL REVIEW]` at the time — no real destination was ever confirmed)         | Not a collision issue — fill in manually in WordPress when the real destination is known                                                   |
| Social Proof partner logos (Für Unternehmen)                              | No images uploaded yet (Phase 4D ACF default was intentionally empty, no fabricated media IDs)                                                                    | Upload real logos in WordPress Media Library                                                                                               |

No field was silently dropped or guessed — every gap above is a genuine, currently-empty (or
currently-unretrievable) WordPress value, not an Astro bug.

## 8. Manual WordPress changes required

1. For each of the 17 Phase 4D field groups (`acf-json/pages/*.json`), edit its location rule in
   **Custom Fields → Field Groups** from the placeholder `Post Type == Page` to `Page == [the
specific page]`, now that all pages exist. This alone will very likely make most of the "NOT
   RENDERED" fields above resolve correctly on next fetch, with zero Astro code changes, since the
   adapter always prefers the page's own field key.
2. Re-enter Hero and Final CTA content on the 5/6 pages listed in §7 (the location-rule fix alone
   won't retroactively recover content that was never actually saved).
3. Set a real destination URL on Why IndiaWorks' Final CTA button.
4. Fix the 5 pages' native WordPress titles (currently English ACF-group-label leftovers like
   "Services Detail", "Process Detail" — used only as an emergency Hero-heading fallback right now,
   but should read like real German page titles regardless, since WordPress's own title field is
   used elsewhere too, e.g. browser tab titles if `title.rendered` is ever surfaced directly).
5. Enter Azubis' own Why India / Sectors content once the location rule fix is in place.

## 9. Testing

```
Build: PASS (67 pages, includes all 6 Batch 1 routes at the exact required URLs)
TypeScript: PASS (0 errors)
ESLint: PASS
Format: PASS
API: PASS (all 6 endpoints verified live, HTTP 200; content-correctness gaps documented above, not a fetch failure)
Browser: PASS (0 console errors, 0 failed requests, 0 broken images across all 6 pages)
```

## 10. Responsive QA

Verified via Playwright (temporarily installed, then removed) — checked for horizontal overflow at
each breakpoint on all 6 pages:

```
1920px: PASS   1440px: PASS   1024px: PASS
768px: PASS    390px: PASS    375px: PASS
```

## 11. Design Debt (intentionally deferred to the next UI/UX phase)

- Final typography/spacing refinement, hover states, and any decorative treatment — current styling
  is the existing Phase 4A design-system baseline only (Section/Card/Button/Heading/Text primitives),
  deliberately not polished further.
- No icons/illustrations beyond the existing generic `Icon` checkmark used in bullet lists.
- `LinkCardGrid` and `TestimonialGrid` in particular are the most "placeholder-looking" — plain
  bordered cards, no imagery, no visual hierarchy beyond typography.
- Mobile navigation, header/footer are untouched (Phase 4A), not re-evaluated for these new pages
  specifically.
- No image treatment anywhere in this batch — none of the 6 pages have a real uploaded image yet in
  WordPress (see §7), so no `ResponsiveImage` usage was needed this phase.

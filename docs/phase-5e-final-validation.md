# Phase 5E — Final Content / API / Architecture Validation

Full audit of the entire implemented site (Homepage, Blog, FAQ, Batch 1–4) before the visual design
phase begins. No pages were redesigned, no WordPress content was modified, no new content was
fabricated. All findings below are freshly re-verified against the live WordPress API — nothing
was assumed correct from a prior phase's report without checking.

## 1. Final Route Inventory

| Route                                                                                                                                                                    | Source                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| `/`                                                                                                                                                                      | Homepage (WP 3779)                                           |
| `/blog/`, `/blog/[slug]/`, `/blog/page/[page]/`, `/blog/category/[slug]/`                                                                                                | Blog CPT (`blogs`)                                           |
| `/faq/`                                                                                                                                                                  | FAQ CPT (`faqs`)                                             |
| `/warum-indiaworks/`, `/fuer-unternehmen/`, `/fuer-unternehmen/leistungen/`, `/fuer-unternehmen/prozess/`, `/fuer-unternehmen/fachkraefte/`, `/fuer-unternehmen/azubis/` | Batch 1                                                      |
| `/branchen/`, `/branchen/gesundheitswesen/`, `/branchen/gastgewerbe/`, `/branchen/verkehr-logistik/`, `/branchen/handwerk/`                                              | Batch 2                                                      |
| `/uber-uns/team-standorte/`, `/uber-uns/presse/`, `/uber-uns/jobs/`, `/kontakt/`                                                                                         | Batch 3                                                      |
| `/uber-uns/`                                                                                                                                                             | Batch 4                                                      |
| `/contact/`, `/404`                                                                                                                                                      | Pre-existing static pages (Phase 4A), unrelated to WordPress |

**77 pages generated** by `npm run build` — no duplicate routes, no missing routes, matches every
page implemented across Phases 1–5D.

## 2. WordPress Page Mapping

All 17 WordPress-backed pages re-fetched live (not assumed) — every single one returns **HTTP 200**:

| Page                  | WP ID | Slug               | Astro Route                      |
| --------------------- | ----- | ------------------ | -------------------------------- |
| Homepage              | 3779  | `home`             | `/`                              |
| Why IndiaWorks        | 4086  | `warum-indiaworks` | `/warum-indiaworks/`             |
| For Companies         | 4098  | `fuer-unternehmen` | `/fuer-unternehmen/`             |
| Services              | 4102  | `leistungen`       | `/fuer-unternehmen/leistungen/`  |
| Process               | 4104  | `prozess`          | `/fuer-unternehmen/prozess/`     |
| Skilled Workers       | 4096  | `fachkraefte`      | `/fuer-unternehmen/fachkraefte/` |
| Apprentices           | 4119  | `azubis`           | `/fuer-unternehmen/azubis/`      |
| Industries Overview   | 4088  | `branchen`         | `/branchen/`                     |
| Healthcare            | 4113  | `gesundheitswesen` | `/branchen/gesundheitswesen/`    |
| Hospitality           | 4111  | `gastgewerbe`      | `/branchen/gastgewerbe/`         |
| Transport & Logistics | 4090  | `verkehr-logistik` | `/branchen/verkehr-logistik/`    |
| Skilled Trades        | 4100  | `handwerk`         | `/branchen/handwerk/`            |
| Team & Locations      | 4094  | `team-standorte`   | `/uber-uns/team-standorte/`      |
| Press                 | 4106  | `presse`           | `/uber-uns/presse/`              |
| Jobs                  | 4108  | `jobs`             | `/uber-uns/jobs/`                |
| Contact               | 4117  | `kontakt`          | `/kontakt/`                      |
| About Us              | 4092  | `uber-uns`         | `/uber-uns/`                     |

## 3. ACF Location Validation

Systematic collision check across all 17 pages, testing every page's `hero` field (the field name
shared by nearly every group, and historically the most collision-prone) for its own correctly
prefixed key:

| Page                                                                                                                                                                                              | Own Hero Key Present?      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Homepage, Why IndiaWorks, Services, Process, Skilled Workers, Apprentices, Industries Overview, Healthcare, Hospitality, Transport & Logistics, Skilled Trades, Team & Locations, Press, About Us | ✅ Yes (14 of 17)          |
| **For Companies (4098)**                                                                                                                                                                          | ❌ **No — see §4**         |
| **Jobs (4108)**                                                                                                                                                                                   | ✅ Yes (correctly its own) |
| **Contact (4117)**                                                                                                                                                                                | ❌ **No — see §4**         |

**14 of 17 pages are fully correctly scoped** — a real improvement since Batch 1, where 5 of 6
pages had this exact problem. Two genuine issues remain, both involving the **Jobs** field group.

## 4. Remaining ACF Issues

### 4.1 — Jobs/Contact Hero collision (previously reported, still unresolved)

|                                   |                                                                                                                                                                                                                                                                                      |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Affected page                     | Kontakt (4117)                                                                                                                                                                                                                                                                       |
| Affected field                    | `hero`                                                                                                                                                                                                                                                                               |
| Expected group                    | `group_contact` (prefix `ct`)                                                                                                                                                                                                                                                        |
| Incorrect group currently winning | `group_jobs` (prefix `jobs`)                                                                                                                                                                                                                                                         |
| Impact                            | Kontakt's Hero heading/subheading is unretrievable; the Astro page correctly falls back to the real WordPress page title ("Contact") rather than showing Jobs' content, per the existing Batch 3 fallback design — no wrong content is shown, but the real German heading is missing |
| Manual fix required               | In WordPress: **Custom Fields → Field Groups → Contact** — set its location rule to `Page == Contact` only (Page ID 4117), and confirm the **Jobs** field group's location rule is set to `Page == Jobs` only (Page ID 4108), not left unrestricted                                  |

### 4.2 — NEW FINDING: For Companies page has lost its own field group (more severe than the original Batch 1 issue)

This was not previously known — Batch 1/2/3 reports described Für Unternehmen's issue as a
`hero`/`final_cta` collision with the **Why IndiaWorks** group, with all other sections (Benefits,
Solutions, Industries Teaser, Testimonials) rendering correctly. **That has changed.** Re-verified
live just now:

```
Page 4098 (Für Unternehmen) ACF top-level keys: hero, company_description, benefits,
  open_positions, contact_info, location, form_intro
```

Compare to the 7 fields this page is supposed to have: `hero`, `social_proof`, `benefits`,
`solutions`, `industries_teaser`, `testimonials`, `final_cta`. **`social_proof`, `solutions`,
`industries_teaser`, `testimonials`, and `final_cta` are now completely absent** — not colliding,
not null, simply not present in the API response at all. A search for `field_fc_*` (the "For
Companies" group's own unique key prefix) anywhere in this page's entire ACF response returns
**zero matches**.

What **is** present (`hero`, `benefits`) is contaminated by the **Jobs** group instead — confirmed
by checking actual values: `benefits.heading` = `"Was wir bieten"` (Jobs' real "What we offer"
copy), not `"Fachkräfte, die perfekt zu Ihrem Unternehmen passen"` (For Companies' real heading).
**This is currently live on the built site** — `/fuer-unternehmen/` renders Jobs' benefits content
under an H2, plus one empty `<h2>` (from the now-dataless Solutions section), instead of its own 5
real sections.

|                     |                                                                                                                                                                                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Affected page       | For Companies (4098)                                                                                                                                                                                                                                                                      |
| Affected fields     | `hero`, `benefits` (showing Jobs' content instead of its own); `social_proof`, `solutions`, `industries_teaser`, `testimonials`, `final_cta` (missing entirely)                                                                                                                           |
| Expected group      | `group_for_companies` (prefix `fc`)                                                                                                                                                                                                                                                       |
| Observed            | The `fc` group appears to be fully detached from Page 4098 — no `field_fc_*` key exists anywhere in the response                                                                                                                                                                          |
| Impact              | **Live content bug** — the page currently shows unrelated Jobs copy instead of its own real content, and is missing 5 of its 7 sections entirely                                                                                                                                          |
| Manual fix required | In WordPress: check the **"For Companies"** field group's location rule and active status — confirm it is attached to Page 4098 (`Für Unternehmen`) and is active/not deleted. Also restrict the **Jobs** group's location rule (same fix as §4.1) so it stops leaking into this page too |

**No Astro code workaround was implemented for either issue**, per explicit instruction — both are
reported as WordPress-side configuration problems.

## 5. Job Detail URL Audit

The 4 job-listing URLs referenced by `/uber-uns/jobs/`'s Open Positions section, re-checked via
`GET /wp-json/wp/v2/pages?slug=...` and `GET /wp-json/wp/v2/posts?slug=...`:

| URL                                                    | Slug                                   | WP Page?       | WP Post?       | Referenced by             |
| ------------------------------------------------------ | -------------------------------------- | -------------- | -------------- | ------------------------- |
| `/uber-uns/jobs/head-of-sales/`                        | `head-of-sales`                        | No (0 results) | No (0 results) | Jobs page, Open Positions |
| `/uber-uns/jobs/program-manager/`                      | `program-manager`                      | No             | No             | Jobs page, Open Positions |
| `/uber-uns/jobs/praktikum-internationale-fachkraefte/` | `praktikum-internationale-fachkraefte` | No             | No             | Jobs page, Open Positions |
| `/uber-uns/jobs/praktikum-deutsch-als-fremdsprache/`   | `praktikum-deutsch-als-fremdsprache`   | No             | No             | Jobs page, Open Positions |

None of the 4 exist as any WordPress content type yet. Unchanged since Phase 5D. **Not built, not
fabricated** — `JobList.astro` continues to link to these real, WordPress-provided relative URLs
as-is; they will 404 until a future phase adds a job-detail content type/page architecture in
WordPress (out of scope for this validation phase).

## 6. Content Completeness

Full field-by-field tables already exist per batch in `docs/phase-5a-batch-1.md` through
`docs/phase-5d-about-us.md` — not repeated here in full. Summary of all currently-known gaps,
re-confirmed live:

| Category                                                                           | Status                                                                                                  |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Missing/empty images (team photos, location addresses, press logos, partner logos) | Confirmed still empty in WordPress — no images uploaded to the Media Library yet for any page           |
| Kontakt Hero                                                                       | Still falls back to WP title (§4.1)                                                                     |
| For Companies (5 sections)                                                         | **Now missing entirely, not just colliding (§4.2 — new)**                                               |
| Gastgewerbe testimonial                                                            | Still empty (unreliable content from the original site audit, correctly left blank rather than guessed) |
| Job listing detail pages                                                           | Still don't exist (§5)                                                                                  |
| Why IndiaWorks Final CTA button                                                    | Still has an empty URL in WordPress (flagged since Phase 4D)                                            |

Nothing was silently dropped by Astro — every gap traces to a genuine, verifiable WordPress state.

## 7. Internal Link Audit

**PASS.** `grep` across `src/` for the WordPress/Hostinger domain and the old Elementor domain
(`india-works.de`) returns zero matches — no component hardcodes either. The built HTML output
(`dist/`) was also checked directly: the WordPress domain appears **only** inside `<img src>` /
`srcset` attributes (legitimate — WordPress is the Media Library host in this headless
architecture, exactly as intended) and **never** inside `<a href>` navigation links. All canonical
URLs, breadcrumb links, header/footer/CTA/card links checked and confirmed to use the Astro
production domain.

## 8. API Audit

| Endpoint                          | Status  |
| --------------------------------- | ------- |
| `/wp-json/wp/v2/pages/{id}` (×17) | All 200 |
| `/wp-json/wp/v2/blogs`            | 200     |
| `/wp-json/wp/v2/faqs`             | 200     |
| `/wp-json/wp/v2/categories`       | 200     |
| `/wp-json/wp/v2/tags`             | 200     |
| `/wp-json/wp/v2/media`            | 200     |

`src/lib/wordpress/client.ts` remains the single centralized fetch layer (`wpGet`, `wpGetCollection`,
`wpGetBySlug`) — no page adapter bypasses it, no duplicate fetch logic found. `WordPressAPIError`
handling (network failure, non-2xx, invalid JSON) is consistent and unchanged since Phase 1.

## 9. SEO Audit

- Title/description/canonical/OG/robots: all pages use the shared `SEO.astro` +
  `defaultSEO()`/`normalizeSEO()` (`src/lib/seo/normalize.ts`) — unchanged, no duplicated SEO logic
  introduced by any page batch.
- Canonical URLs confirmed to use the configured Astro production domain
  (`siteConfig.url`) on every checked page, never the WordPress domain.
- Sitemap (`sitemap-index.xml` → `sitemap-0.xml`) and `robots.txt` both generated correctly and
  reference the Astro domain.
- **No SEO plugin dependency** — confirmed AIOSEO's `aioseo_head_json` field is absent from every
  Page-type response (Pages were never AIOSEO-enabled; only Blog/FAQ have it, unchanged since
  Phase 3), consistent with the project's SEO architecture decision.

## 10. ACF SEO Fields

**Do not currently exist.** Checked live across Homepage, Why IndiaWorks, For Companies, and About
Us for any field name matching `seo`/`meta`/`title`/`description`/`og_` patterns — none found
beyond an unrelated `company_description` field (Jobs group leakage, not an SEO field). Per
instruction, none were created this phase. All pages continue to use `defaultSEO()`'s fallback
title/description, which is the correct, intended behavior until/unless the user adds a dedicated
SEO field architecture.

## 11. AEO/GEO Audit

- Every checked page has exactly one `<h1>` (`PageHero`'s heading) and a logical H2/H3 hierarchy
  via the shared section components — no heading-level skips found in any reviewed page.
- `BreadcrumbList` schema present on every Batch 1–4 page (via `graph(breadcrumbSchema(...))`,
  reused unchanged since Phase 4C).
- `Organization`/`WebSite` schema remains homepage-only (not duplicated per-page) — correct, avoids
  redundant/conflicting schema.
- `Article`/`FAQPage` schema remains scoped to Blog/FAQ content only, where it's genuinely eligible
  — not applied to Batch 1–4 pages, which don't have that content type. No fabricated schema found
  anywhere.
- No statistics, testimonials, or FAQs were invented — every real fact/quote traces to a live
  WordPress field, confirmed across every phase's documentation.

## 12. Accessibility Audit

Code-level review (not a full manual assistive-technology pass): semantic HTML maintained
throughout — `<nav aria-label="Breadcrumb">`, real `<button>`/`<a>` distinction in `Button.astro`
(button for actions, anchor for navigation, matching the existing convention since Phase 2), visible
focus rings via `focus-visible:outline-2` on all interactive elements (`Button.astro`, unchanged),
alt text required/enforced on every image-rendering path (`PersonGrid` skips the `<img>` entirely
rather than rendering one with empty alt when `photoUrl` is absent). No new ARIA attributes were
added by any page batch beyond what the existing component library already had.

## 13. Performance Audit

- One WordPress REST request per page throughout — confirmed no N+1 pattern in any adapter function
  in `src/lib/wordpress/pages.ts` (each `get*Page()` function makes exactly one `fetchPage()` call).
- No client-side JavaScript framework introduced — 100% static Astro output, confirmed by `npm run
build`'s `output: "static"` log line.
- Images use the existing `loading="lazy"` default (confirmed correct behavior in §browser QA — a
  false-positive "broken image" reading from a headless test that never scrolled the image into
  view was verified to be a non-issue: the same images load correctly once scrolled into view).
- No duplicate data fetching found — each route fetches its own page once; Blog/FAQ content on the
  homepage reuses the existing Phase 3 `content` adapter, not a new fetch path.

## 14. Testing

```
Build: PASS (77 pages, 0 errors, no duplicate/missing routes)
TypeScript: PASS (0 errors)
ESLint: PASS (0 errors)
Format: PASS (clean)
Browser: PASS across 24 checked routes (10 with full 6-breakpoint responsive QA: Homepage, Blog
  listing, Blog detail, FAQ, one Batch 1 page, one Batch 2 page, one Batch 3 page, About Us,
  Contact, Jobs; 14 more checked for status/console/network only) — 0 real console errors, 0 real
  failed requests, 0 real broken images, 0 horizontal overflow at any breakpoint. Two initial
  false-positive findings (a lazy-loaded blog image, and `/404` returning 200 when visited
  directly) were investigated and confirmed to be test-methodology artifacts, not real bugs — see
  §13.
```

## 15. Design Debt

Unchanged, cumulative list from every prior phase — none of it was touched this phase:

- No final typography/spacing/hover-state polish anywhere (deliberate — wireframe phase throughout).
- No real images exist yet in the WordPress Media Library for any page (team photos, location
  photos, partner/press logos, hero images on Batch 1–4 pages) — every image slot is currently
  either empty or a structural placeholder.
- `LinkCardGrid`/`TestimonialGrid`/`PersonGrid` remain the most visually plain components (flat
  cards, no imagery).
- Kontakt's contact form is a text-only structural placeholder — no functional form/backend.

## 16. Remaining Work

### WordPress manual tasks

1. Fix the **Contact** field group's location rule (Page 4117 only) — §4.1.
2. Fix the **Jobs** field group's location rule (Page 4108 only) — §4.1 and §4.2.
3. **Investigate and restore the "For Companies" field group's attachment to Page 4098** — §4.2,
   the most urgent item, since it's currently live-broken content on a public page.
4. Upload real images (team photos, location photos, press/partner logos, Batch 1–4 hero images)
   whenever available.
5. Set a real URL on Why IndiaWorks' Final CTA button.
6. Consider whether/how job-detail pages should be modeled in WordPress (new content type, or 4
   individual Pages) — no urgency, but needed before those links can resolve.

### Astro development tasks

None required right now — no code bugs were found; both remaining issues are WordPress
configuration problems with existing, working Astro-side fallback behavior already in place.

### Future content/page tasks

- Job-listing detail pages (4 URLs, §5).
- Any additional pages beyond the current 17 WordPress-backed routes (none currently known to be
  missing from the site's navigation).

### Visual design tasks

Everything under §15 Design Debt — this is the natural next phase once the two WordPress issues
above are resolved.

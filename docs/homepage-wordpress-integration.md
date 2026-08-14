# Homepage WordPress → Astro Integration

Documents how the homepage moved from mock/static data to real WordPress content. Scope: the
homepage only — no other page's integration was touched.

## 1. WordPress homepage

- **Page ID**: `3779` (title "Home", slug `home`, status `publish`)
- **Endpoint**: `GET /wp-json/wp/v2/pages/3779` — confirmed live before writing any code
  (`/posts/3779` and `/blogs/3779` both 404; `/pages/3779` is correct)
- **Configuration**: `WORDPRESS_HOME_ID` env var (default `3779`), validated via `astro:env` in
  `astro.config.mjs` — the ID exists in exactly one place, not hardcoded across files

## 2. ACF field mapping

| WordPress ACF Field                               | Astro Field              | Component                               | Status                                                                                                                                                                                                                     |
| ------------------------------------------------- | ------------------------ | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hero.eyebrow`                                    | `hero.eyebrow`           | `Hero.astro`                            | PASS                                                                                                                                                                                                                       |
| `hero.heading`                                    | `hero.heading`           | `Hero.astro`                            | PASS                                                                                                                                                                                                                       |
| `hero.description`                                | `hero.description`       | `Hero.astro`                            | PASS                                                                                                                                                                                                                       |
| `hero.primary_cta.{link,style}`                   | `hero.primaryCta`        | `Hero.astro`                            | PASS                                                                                                                                                                                                                       |
| `hero.secondary_cta.{link,style}`                 | `hero.secondaryCta`      | `Hero.astro`                            | PASS (empty in WP → correctly omitted, not rendered)                                                                                                                                                                       |
| `hero.image`                                      | `hero.image`             | `Hero.astro`                            | **Fallback** — empty in WP, adapter substitutes the local placeholder graphic (`/mock/hero-indiaworks.svg`) rather than inventing a URL. Upload a real image to switch this to PASS.                                       |
| `trust_bar.item_1..4.{label,icon}`                | `trustBar[]`             | `TrustBar.astro`                        | PASS — 3 of 4 slots populated; the empty 4th slot is filtered out, not rendered as a blank item                                                                                                                            |
| `services.heading`                                | `services.heading`       | `ServiceGrid.astro`                     | PASS                                                                                                                                                                                                                       |
| `services.description`                            | `services.description`   | `ServiceGrid.astro`                     | PASS                                                                                                                                                                                                                       |
| `services.item_1..6.{icon,title,description,cta}` | `services.items[]`       | `ServiceGrid.astro`/`ServiceCard.astro` | PASS (all 6 real services); each item's `cta` is empty in WP → correctly omitted per item                                                                                                                                  |
| `services.view_all_link`                          | `services.viewAllCta`    | _(none)_                                | **Modeled, not rendered** — `ServiceGrid.astro` has no UI slot for a "view all" link; adding one would be a visual change outside this phase's scope. Normalized and available on the `Homepage` object if wired up later. |
| `audience.heading`                                | `audience.heading`       | `AudienceSection.astro`                 | PASS                                                                                                                                                                                                                       |
| `audience.item_1..2.{title,description,cta}`      | `audience.items[]`       | `AudienceSection.astro`                 | PASS                                                                                                                                                                                                                       |
| `process.heading`                                 | `process.heading`        | `ProcessSteps.astro`                    | PASS                                                                                                                                                                                                                       |
| `process.item_1..6.{title,description}`           | `process.steps[]`        | `ProcessSteps.astro`                    | PASS — order and count are fully WordPress-controlled (the component numbers steps by array position, nothing hardcoded)                                                                                                   |
| `featured_content.heading`                        | `featuredContentHeading` | `FeaturedContent.astro`                 | PASS                                                                                                                                                                                                                       |
| `final_cta.heading`                               | `finalCta.heading`       | `CTASection.astro`                      | PASS                                                                                                                                                                                                                       |
| `final_cta.description`                           | `finalCta.description`   | `CTASection.astro`                      | PASS                                                                                                                                                                                                                       |
| `final_cta.cta.{link,style}`                      | `finalCta.cta`           | `CTASection.astro`                      | PASS                                                                                                                                                                                                                       |

**Not mapped (by design, out of this phase's scope)**: `certification_strip`, `stats`,
`partner_spotlight`, `why_us`, `testimonial`, `press_mentions` — all have real content in
WordPress, but no matching Astro component exists yet (see `docs/phase-4-content-mapping.md`).
Building new sections would be a homepage redesign, explicitly out of scope here.

## 3. Astro model

`src/types/homepage.ts` — a `Homepage` interface that aggregates the _existing_ marketing types
(`HeroContent`, `TrustBarItem`, `ServiceItem`, `AudienceItem`, `ProcessStep`, `CTA` from
`src/types/marketing.ts`), rather than redefining them. This is why zero section components needed
changes — the adapter's output already matches each component's existing `Props` type exactly.

## 4. WordPress adapter

`src/lib/wordpress/homepage.ts` — `getHomepage()`:

1. Fetches `GET /pages/{WORDPRESS_HOME_ID}` (one request).
2. Unwraps `acf` via the existing `getAcf()` helper (handles the "not exposed" `[]` state, same
   pattern as the Blog/FAQ adapters).
3. Normalizes each section, handling two live-confirmed ACF quirks everywhere:
   - **Empty Link fields return `''`** (not `null`, not an empty object).
   - **Empty Image fields return `''` or `null`** (both observed live).
4. Filters out incomplete items (e.g. an item with no title) rather than rendering something
   broken — a CTA needs both a label and a URL to count as present; a trust-bar item needs a label.
5. Returns `null` on any failure (network error, missing page, missing ACF, malformed data) —
   never throws. `console.warn` logs the reason so failures are visible in build/dev output.

## 5. Component mapping

No section component (`Hero.astro`, `TrustBar.astro`, `ServiceGrid.astro`, `ServiceCard.astro`,
`AudienceSection.astro`, `ProcessSteps.astro`, `CTASection.astro`, `FeaturedContent.astro`) was
modified. Only `src/pages/index.astro` changed — it now calls `getHomepage()` instead of importing
the mock data files directly, matching the required architecture:

```
WordPress Page 3779 → REST API → homepage adapter → typed Homepage model → existing components
```

No WordPress-specific logic exists in any component — they still only know about
`src/types/marketing.ts` shapes, same as Phase 4A.

## 6. Blog integration

**Unchanged.** `FeaturedContent.astro` still receives posts from `content.getPosts({ perPage: 3 })`
— the existing Blog adapter (Phase 3), fetching the latest 3 real posts automatically. The
Homepage ACF group has no blog-relationship field (none was built in Phase 4B, since the existing
implementation already auto-fetches), so there's nothing to switch to. Only the section **heading**
now comes from WordPress (`featured_content.heading`).

## 7. FAQ integration

**Unchanged.** `FAQPreview.astro` still receives FAQs from `content.getFAQs()` (Phase 3 FAQ
adapter), sliced to 4. No FAQ-relationship field exists in the Homepage ACF group. FAQ Preview has
no heading field in ACF either (per the Phase 4B decision — it wasn't overridden in `index.astro`
before, so it was treated as static) — it still uses the component's own default heading.

## 8. Image handling

`normalizeHeroImage()` in the adapter: real WordPress image → `{url, alt, width, height}` built
from the ACF Image field (return_format: array); empty → local placeholder fallback (never an
invented URL, never a crash). No other homepage section currently has an Astro-rendered image
field (`certification_strip.logo`, `partner_spotlight.image`, `press_mentions.*.logo` all exist in
ACF but aren't consumed — see §2).

## 9. Link handling

Every ACF Link+Style group normalizes through `normalizeCta()`/`normalizeLinkAsCta()` into the
existing `CTA` shape (`{label, url, target, style}`) — components never see ACF's raw
`{title, url, target}` Link structure or the empty-string empty-state.

## 10. Optional fields

Verified empty-state handling end-to-end against the live response:

- Hero secondary CTA (empty in WP) → not rendered.
- Trust bar item 4 (empty label in WP) → filtered out, exactly 3 items render.
- All 6 service item CTAs (empty in WP) → none rendered.
- Both audience item CTAs (empty in WP) → none rendered.
  No empty headings, empty paragraphs, or empty cards render anywhere on the built homepage.

## 11. SEO field mapping

**No ACF SEO fields exist** — confirmed live (the `acf` response has exactly the 13 content
sections, no `seo` key) and consistent with the Homepage ACF group as built in Phase 4B (SEO fields
were explicitly not created there, pending confirmation of the AIOSEO-vs-ACF architecture
question). AIOSEO also returns no data for this Page (`aioseo_head_json` absent from the live
response — Pages may not be included in AIOSEO's REST-enabled post types). The homepage therefore
continues using `defaultSEO()` (`src/lib/seo/normalize.ts`) with `siteConfig.defaultTitle`/
`defaultDescription`, unchanged from Phase 4A. Canonical URL continues to be computed from the
Astro site domain, never WordPress's — verified in the built output
(`http://localhost:4321/`, not the WordPress domain).

## 12. Error handling

`getHomepage()` never throws. `src/pages/index.astro` falls back to `mockHomepage`
(`src/data/homepage/mockHomepage.ts`, assembled from the existing `src/data/homepage/*.ts` files)
if WordPress is unreachable, the page is missing, or ACF data is absent — logged via
`console.warn`, not silent. Mock data is no longer the production source; it's a resilience
fallback and local-dev/testing convenience only, per the required architecture.

## 13. Testing results

```
Build: PASS (61 pages, including homepage with real WordPress data)
TypeScript: PASS (0 errors)
ESLint: PASS
Format: PASS
API: PASS (GET /wp-json/wp/v2/pages/3779 verified live before and after integration)
Browser: PASS (0 console/network errors — see visual QA screenshots)
```

Verified directly in the built HTML (not just visually): real German hero heading present, real
6 services present, exactly 3 trust-bar items (4th correctly excluded), hero image correctly
falls back to the local placeholder, hero primary CTA shows the real WordPress label, the old
mock's secondary CTA text is absent, canonical URL uses the Astro domain.

# IndiaWorks — Headless WordPress + Astro

## 1. Project Purpose

Public-facing website rebuilt on Astro, with WordPress used purely as a headless CMS. WordPress
manages content (blog articles, FAQs, media, authors, categories); Astro owns everything the
visitor sees — layout, design, routing, performance, and SEO/AEO/GEO. See `PRD.md` for the full
product requirements and `CLAUDE.md` for the standing project instructions this build follows.

**Status:** Phase 1 (technical foundation), Phase 2 (frontend-first design system, blog + FAQ
templates), and Phase 3 (real WordPress + ACF integration) complete. The site now renders real
WordPress content — 41 blog posts, live categories/tags/images. Homepage, header/footer, and other
marketing pages are not built yet. See [Known Issues](#13-known-issues) and
[Recommended Next Phase](#14-recommended-next-phase).

**Phase 2 changed the development approach**: the frontend content model (`src/types/content.ts`)
is the source of truth, designed around what the templates need — not around WordPress's data
shape. **Phase 3 connected it to real WordPress data** once the required ACF fields existed (see
`docs/acf-gap-analysis.md` for the full field mapping and current data quality). See
`docs/content-model.md` for the full field-by-field spec.

## 2. Architecture

```
User → Astro Frontend (this repo) → Content Adapter → WordPress REST API (active) | Mock Data (dev/test)
```

`src/lib/content/index.ts` exports the active content source — currently `wordpressContentSource`.
Components and pages import from there and never know or care whether the data came from
WordPress or mock fixtures; `mockContentSource` remains fully maintained for local development. See
`docs/frontend-components.md` and `docs/content-model.md`.

## 3. Local Development

```bash
npm install
npm run dev          # dev server at http://localhost:4321
npm run build         # production build to dist/
npm run preview       # preview the production build
npm run typecheck     # astro check
npm run lint           # eslint .
npm run lint:fix
npm run format         # prettier --write .
npm run format:check
```

Requires Node ≥ 22.12 (see `engines` in `package.json`).

## 4. Environment Variables

Copy `.env.example` to `.env` and fill in real values. Never commit `.env`.

| Variable                | Purpose                                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------- |
| `PUBLIC_SITE_URL`       | Public URL of the Astro frontend. Used for canonical URLs, sitemap, structured data. Client-exposed. |
| `PUBLIC_DEFAULT_LOCALE` | Default site locale (multilingual-ready; single locale in Phase 1). Client-exposed.                  |
| `WORDPRESS_URL`         | WordPress site base URL. Server-only.                                                                |
| `WORDPRESS_API_URL`     | WordPress REST API base, e.g. `https://wp.example.com/wp-json/wp/v2`. Server-only.                   |

Env vars are validated and typed via Astro's `astro:env` (see `astro.config.mjs`) — server-only
values are never bundled into client JavaScript.

## 5. WordPress API Architecture — Decision

**WordPress REST API**, not WPGraphQL.

**Why:** the live content model (Posts, FAQs, Categories, Tags, Authors) is relatively simple
relational data that the REST API handles natively, with no extra plugin required. WPGraphQL
would add a plugin dependency (and likely WPGraphQL for ACF later) for no clear benefit at this
content scale. Revisit if the content model grows significantly more relational/nested.

**SEO data source:** the All in One SEO (AIOSEO) plugin was installed on the WordPress site
specifically so per-post SEO title/description/canonical/OG/Twitter/schema data is available via
its `aioseo_head_json` REST field. Without it, no SEO plugin was exposing this data via REST.

## 6. WordPress Content Model (as verified against the live install)

| WordPress post type       | REST base           | Role                                                                                                                                                                                                                     |
| ------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `blog` (custom post type) | `/wp/v2/blogs`      | **The actual blog content** — 41 published articles migrated from the previous site (`india-works.de`). Real article bodies live in the ACF `blog_content` field (see `docs/acf-gap-analysis.md`), not native `content`. |
| `post` (native)           | `/wp/v2/posts`      | Separate News/press-mention content (9 items). **Not used by this data layer** — out of scope, decided with the project owner.                                                                                           |
| `faq` (custom post type)  | `/wp/v2/faqs`       | Dedicated FAQ type. **1 published entry** as of Phase 3 (`test-faq-1`) — clearly placeholder/test content, not real FAQ copy yet.                                                                                        |
| `category` (taxonomy)     | `/wp/v2/categories` | Shared by `blog` and `faq` — there is no dedicated FAQ taxonomy.                                                                                                                                                         |

Both REST bases (`blogs`, `faqs`) changed at least once during development — always confirm live
via `/wp-json/wp/v2/types` before assuming an endpoint path.

### Resolved this phase

- **ACF field values are now exposed via REST** — both field groups ("Blog", "FAQs") have "Show in
  REST API" enabled. `docs/acf-gap-analysis.md` has the full mapping and verified data quality
  (e.g. `blog_content` is fully populated on all 41 posts; `blog_summary` on only 2).
- **`blog` now has `editor`/`excerpt`/`page-attributes`/`thumbnail` REST support.**

### Still open (not fixable from this codebase — needs wp-admin access)

1. **Author display names are unset** — real posts still render `shivam.kumar@oslohq.com` as the
   byline instead of a real name (_Users → Profile → Display name_). Matters for AEO/GEO.
2. **`faq` still lacks `editor`/`page-attributes` support** — moot right now since the answer comes
   from the ACF `answer` field anyway, but ordering (`menu_order`) isn't available if it's ever needed.
3. **The FAQ dataset is 1 test record** — real FAQ content, and the `related_faqs` relationship
   field (which requires a minimum of 3 linked FAQs per post), can't be meaningfully exercised
   until more FAQs are authored.

## 7. Data Architecture

```
WordPress REST API (active)                    Mock data (dev/test)
src/lib/wordpress/{posts,faqs,categories,       src/data/mock/*.ts
  tags,media,author,acf}.ts
      ↓                                                ↓
      └──────────────────────┬─────────────────────────┘
                 src/lib/content/{wordpress,mock}.ts   — both implement ContentSource
                 src/lib/content/index.ts               — exports the active source
                 src/types/content.ts                   — normalized TypeScript models
                 Astro components / pages
```

`src/lib/content/index.ts` currently exports `wordpressContentSource`. Falling back to mock data
(e.g. WordPress unreachable during development) is a one-line change there — no component or page
touches `mock.ts` or `wordpress.ts` directly, only the shared `ContentSource` interface
(`src/lib/content/types.ts`).

The WordPress side (`src/lib/wordpress/`) fills the `BlogPost`/`FAQ` model from a mix of native
fields and ACF fields (`src/lib/wordpress/acf.ts` handles the "not yet exposed" empty-array state
gracefully) — see `docs/acf-gap-analysis.md` for the full mapping and verified data quality.
`WordPressAPIError` covers network/non-2xx failures; malformed records are skipped with a
`console.warn` rather than failing the page; `null`/`[]` returned for not-found or genuinely-empty
data rather than guessing. `getCategories()`/`getTags()` are memoized per-process since they're
identical across all pages in a single build.

## 8. Folder Structure

```
src/
├── components/
│   ├── seo/            SEO.astro, Canonical.astro, StructuredData.astro
│   ├── typography/       Heading.astro, Text.astro
│   ├── ui/                Container, Section, Button, Badge, Card, Divider, ResponsiveImage
│   ├── content/           AuthorCard, RelatedPosts, TableOfContents, Callout, QuickAnswer
│   ├── blog/               BlogCard, FeaturedArticle, BlogListingView
│   ├── faq/                 FAQAccordion, FAQSection
│   └── navigation/         Breadcrumbs, CategoryNav, Pagination
├── layouts/
│   └── BaseLayout.astro
├── lib/
│   ├── content/          types (ContentSource), mock, wordpress, index (active source), toc, format
│   ├── wordpress/         client, posts, faqs, categories, tags, media, author, acf (ACF empty-state helper)
│   └── seo/                normalize (SEOData), schema (JSON-LD builders)
├── data/
│   └── mock/               authors.ts, categories.ts, posts.ts, faqs.ts — realistic Phase 2 content
├── types/
│   ├── wordpress.ts      raw WP REST shapes
│   └── content.ts         frontend content model — the source of truth (see docs/content-model.md)
├── config/
│   └── site.ts             global site/SEO configuration (single source of truth)
├── pages/
│   ├── index.astro          placeholder — homepage not built yet
│   ├── blog/                 index, page/[page], category/[slug], [slug]
│   ├── faq/                   index
│   ├── 404.astro
│   └── robots.txt.ts
└── styles/
    └── global.css           Tailwind v4 + design tokens (@theme) + Typography plugin config

docs/
├── content-model.md         Full field-by-field frontend content spec
├── wordpress-acf-fields.md  Phase 2 ACF proposal — superseded, kept for historical context
├── acf-gap-analysis.md      The real ACF configuration: field mapping, data quality, gaps (current)
└── frontend-components.md   Component library reference
```

## 9. SEO Architecture

- `src/config/site.ts` — single source of truth for site name, URL, default title/description,
  organization, logo, social links, default OG image, default locale.
- `src/lib/seo/normalize.ts` — `normalizeSEO()` builds `SEOData` from AIOSEO's `aioseo_head_json`
  with fallback to the post's own title/excerpt when AIOSEO has nothing set. **Canonical URLs are
  always computed from `siteConfig.url` + the Astro path, never from AIOSEO's own `canonical_url`**
  — AIOSEO computes that against the WordPress domain, which is not the public site in this
  headless setup. `defaultSEO()` covers pages with no WordPress-backed entity.
- `src/components/seo/SEO.astro` — renders `<title>`, meta description, robots, canonical
  (via `Canonical.astro`), Open Graph, and Twitter/X card tags from an `SEOData` object.
- `src/pages/robots.txt.ts` — dynamic robots.txt pointing at the sitemap.
- `@astrojs/sitemap` — generates `sitemap-index.xml` from all prerendered routes automatically;
  no manual URL list to maintain.

## 10. AEO Architecture

- Semantic HTML foundation (`BaseLayout.astro`, `Breadcrumbs.astro` with `aria-label="Breadcrumb"`
  and `aria-current="page"`, proper heading hierarchy enforced by `Heading`'s `as`/`size` split).
- `BlogPost` carries dedicated AEO fields, rendered by `QuickAnswer` near the top of the article
  (before the main body, so it's easy for both readers and crawlers to find):
  `directAnswer` ("Quick Answer"), `keyTakeaways` (bulleted), plus `importantFacts` and
  `definitions` in the sidebar. See `docs/content-model.md`.
- Article-scoped `faq` (question/answer pairs distinct from the standalone FAQ post type) render
  via `FAQSection` at the end of the article.
- `faqPageSchema()` in `src/lib/seo/schema.ts` builds `FAQPage` JSON-LD — deliberately left for the
  calling page to decide when to use, per Google's eligibility guidance. Applied on `/faq/` (all
  questions genuinely visible) and on blog detail pages only when the article has an inline FAQ
  block — never blanket-applied.

## 11. GEO Architecture

- `organizationSchema()` / `websiteSchema()` in `src/lib/seo/schema.ts` establish the
  Organization/WebSite entity, referenced by `@id` from `articleSchema()` so all schema on a page
  links back to one consistent entity graph.
- `articleSchema()` includes author, publisher, dates, and image — the entity/authority signals
  GEO relies on. **Currently limited by the author display-name issue in §6** — fix that in
  WordPress before this is fully credible for GEO.
- `graph()` combines multiple schema nodes into one JSON-LD document, rendered via
  `<StructuredData>`. Schema is only ever built from real normalized content — nothing is
  fabricated.

## 12. Multilingual Readiness

Not implemented in Phase 1, but nothing blocks it:

- `PUBLIC_DEFAULT_LOCALE` env var and `siteConfig.defaultLocale` already exist as the single
  locale source, rather than hard-coded `"en"` scattered through components.
- `SEO.astro` accepts a `locale` prop independent of the site default.
- The WordPress `category` taxonomy content is already in German — no component assumes
  English-only content.
- Adding real multilingual support later means: locale-prefixed routing (`/en/`, `/de/`, …),
  `hreflang` tags in `SEO.astro`, and a decision on how WordPress will store translations
  (WPML/Polylang) — none of that is decided or built yet.

## 13. Known Issues

- **`getFeaturedPosts()` always returns `[]`** — there's no `featured` ACF field, confirmed absent
  from the live ACF export; guessing which posts to feature would be worse than showing none.
- **`BlogPost.faq` and `.relatedFAQs` are `[]` for all 41 real posts** — the underlying ACF fields
  exist and the adapter code is written and tested, but no editor has populated them yet (and
  `related_faqs` requires ≥3 linked FAQs, while only 1 FAQ exists). See `docs/acf-gap-analysis.md`.
- **AEO fields (`directAnswer`, `keyTakeaways`, `importantFacts`, `definitions`) have no WordPress
  source at all** — confirmed absent from the ACF export. `QuickAnswer` and the sidebar panels
  correctly render nothing for real content (not an empty box) rather than erroring.
- **`blog_summary` (excerpt) is empty on 39 of 41 real posts** — handled gracefully (the excerpt
  line is hidden, not shown empty) but means most blog cards currently show no summary text.
- **The FAQ dataset is 1 test record** (`test-faq-1`) — FAQ page/accordion functionality is
  verified working, but not yet tested against real, varied FAQ content.
- **Author display names are raw emails** — unchanged from Phase 1/2, still open.
- **WordPress category term counts look stale** — a leftover from the content import process, not
  something this codebase can fix.
- **`Astro.props as Props` type assertions** appear in `Heading`, `Text`, and `Section` — Astro's
  automatic `Props`-interface inference didn't hold up for these polymorphic (`as`-prop-driven)
  components. Functionally correct as shipped (verified via `astro check`), worth a closer look if
  it recurs in future polymorphic components.
- `npm audit`/dependency scripts have flagged `esbuild` and `fsevents` install scripts as pending
  review (`npm warn allow-scripts`) — informational, not run automatically.

## 14. Recommended Next Phase

Real WordPress content is live in the existing Phase 2 templates. Reasonable next steps:

```
Author real FAQ content (only 1 test record exists — accordion/page untested against real variety)
      ↓
Author blog_summary + link related_faqs on posts where editorially useful
      ↓
Fix author display names in WordPress (Users → Profile)
      ↓
Homepage, header/footer, remaining marketing pages
```

The AEO fields (quick answer, key takeaways, etc.) remain a documented future improvement
(`docs/acf-gap-analysis.md` §4) — not created automatically, per instructions.

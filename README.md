# IndiaWorks — Headless WordPress + Astro

## 1. Project Purpose

Public-facing website rebuilt on Astro, with WordPress used purely as a headless CMS. WordPress
manages content (blog articles, FAQs, media, authors, categories); Astro owns everything the
visitor sees — layout, design, routing, performance, and SEO/AEO/GEO. See `PRD.md` for the full
product requirements and `CLAUDE.md` for the standing project instructions this build follows.

**Status:** Phase 1 (technical foundation) and Phase 2 (frontend-first design system, blog + FAQ
templates, mock content) complete. Homepage, header/footer, and other marketing pages are not
built yet. See [Known Issues](#13-known-issues) and [Recommended Next Phase](#14-recommended-next-phase).

**Phase 2 changed the development approach**: the frontend content model (`src/types/content.ts`)
is now the source of truth, designed around what the templates need — not around WordPress's
current data shape. Templates render against realistic mock data (`src/data/mock/`) via a content
adapter (`src/lib/content/`), so WordPress can catch up (real ACF fields, see
`docs/wordpress-acf-fields.md`) without the frontend being blocked or redesigned. See
`docs/content-model.md` for the full field-by-field spec.

## 2. Architecture

```
User → Astro Frontend (this repo) → Content Adapter → Mock Data (active) | WordPress REST API (future)
```

`src/lib/content/index.ts` exports the active content source. Components and pages import from
there and never know or care whether the data came from mock fixtures or WordPress — see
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

## 6. WordPress Content Model (as inspected on the live install)

This differs from the PRD's assumption in one important way, discovered during Phase 1 inspection:

| WordPress post type       | REST base           | Role                                                                                                                                                                                      |
| ------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `blog` (custom post type) | `/wp/v2/blog`       | **The actual blog content** — 41 published articles migrated from the previous site (`india-works.de`). This is what `src/lib/wordpress/posts.ts` queries.                                |
| `post` (native)           | `/wp/v2/posts`      | Separate News/press-mention content (9 items). **Not used by this data layer** — out of Phase 1 scope, decided with the project owner. Revisit as a future "News" content type if needed. |
| `faq` (custom post type)  | `/wp/v2/faq`        | Dedicated FAQ type, as the PRD wants. Currently 0 published entries.                                                                                                                      |
| `category` (taxonomy)     | `/wp/v2/categories` | Shared by `blog` and `faq` — **there is no dedicated FAQ taxonomy**. If FAQ topics should differ from blog topics, create a `faq_category` taxonomy in WordPress.                         |

### WordPress-side fixes required (not done by this codebase — needs wp-admin access)

1. **`blog` and `faq` post types don't expose a `content` field via REST.** Their registration is
   missing `editor` support. Until this is added (e.g. a checkbox in whichever plugin registered
   these types, such as Custom Post Type UI → _Additional Supports_ → _Editor_), `Post.content`
   and `FAQ.answer` will always be `null` from this data layer — confirmed against live data,
   not a defect in this code. **Open question:** it's possible the underlying `post_content` is
   itself empty for imported `blog` items (not just hidden from REST) — AIOSEO's auto-generated
   meta description, which normally derives from post content, was empty for the sampled post.
   This needs verification once `editor` support is enabled and `content.rendered` is inspectable.
2. **`faq` is also missing `page-attributes` support**, needed to preserve FAQ ordering via
   `menu_order`. Until then, `getFAQs()` falls back to ordering by publish date — see the comment
   in `src/lib/wordpress/faqs.ts`.
3. **Author display names are unset** — they currently render as the raw admin email
   (`shivam.kumar@oslohq.com`) instead of a real name. Fix in WordPress under _Users → Profile →
   Display name_. This matters for AEO/GEO (author E-E-A-T signals).

## 7. Data Architecture

```
Mock data (active)          WordPress REST API (future, once ACF fields exist)
src/data/mock/*.ts           src/lib/wordpress/{posts,faqs,categories,media,author}.ts
      ↓                            ↓
      └──────────┬─────────────────┘
                 src/lib/content/{mock,wordpress}.ts   — both implement ContentSource
                 src/lib/content/index.ts               — exports the active source
                 src/types/content.ts                   — normalized TypeScript models
                 Astro components / pages
```

`src/lib/content/index.ts` currently exports `mockContentSource`. Switching to WordPress later is
a one-line change there — no component or page touches `mock.ts` or `wordpress.ts` directly, only
the shared `ContentSource` interface (`src/lib/content/types.ts`).

The WordPress side (`src/lib/wordpress/`) is unchanged in spirit from Phase 1 — raw response
shapes in `src/types/wordpress.ts`, `WordPressAPIError` for network/non-2xx failures, malformed
records skipped with a `console.warn` rather than failing the page, `null` returned for
not-found/malformed single-item lookups. It's now updated to fill the richer `BlogPost`/`FAQ`
model, leaving fields WordPress doesn't have yet (see `docs/wordpress-acf-fields.md`) at their
empty defaults rather than guessing.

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
│   ├── wordpress/         client, posts, faqs, categories, media, author (Phase 1, extended)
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
├── wordpress-acf-fields.md  ACF fields required to implement the model in WordPress (not yet created)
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

- **The active content source is mock data, not WordPress** — by design for Phase 2 (see §1), but
  worth stating plainly: nothing on `/blog/` or `/faq/` reflects real WordPress content yet.
- **WordPress still needs the fixes from `docs/wordpress-acf-fields.md`** before
  `wordpressContentSource` (already written, in `src/lib/content/wordpress.ts`) can be switched on:
  `editor`/`page-attributes` REST support on `blog`/`faq`, real author display names, and every ACF
  field in that doc. None of it is created in WordPress yet — Phase 2 intentionally did not touch WordPress.
- **`getFeaturedPosts()` on the WordPress source always returns `[]`** — there's no `featured` ACF
  field yet, and guessing which posts to feature would be worse than showing none.
- **WordPress category term counts look stale** (e.g. the `ratgeber` category shows `count: 0`
  despite being used by published `blog` posts) — a leftover from the content import process, not
  something this codebase can fix.
- **Reading time on mock posts is short** (1–2 min) because the mock articles, while realistic,
  are shorter than typical production-length content — cosmetic, not a bug in the calculation.
- **`Astro.props as Props` type assertions** appear in `Heading`, `Text`, and `Section` — Astro's
  automatic `Props`-interface inference didn't hold up for these polymorphic (`as`-prop-driven)
  components (indexing a lookup object by a prop became implicitly `any` without the cast). Worth
  a closer look if it recurs in future polymorphic components, but functionally correct as shipped
  (verified via `astro check`).
- `npm audit`/dependency scripts have flagged `esbuild` and `fsevents` install scripts as pending
  review (`npm warn allow-scripts`) — informational, not run automatically; review with
  `npm approve-scripts` if desired.

## 14. Recommended Next Phase

Per the project owner's Phase 2 brief, once the frontend (this phase) is approved:

```
WordPress + ACF implementation (docs/wordpress-acf-fields.md)
      ↓
Switch src/lib/content/index.ts from mockContentSource to wordpressContentSource
      ↓
Verify real content renders correctly in the already-built templates
      ↓
Homepage, header/footer, remaining marketing pages
```

The frontend templates, component library, and content model built in Phase 2 should not need to
change for this — that was the point of the adapter architecture.

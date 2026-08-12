# Frontend Content Model

This is the specification for what the frontend needs, independent of how WordPress currently
stores content. It mirrors `src/types/content.ts` exactly — if they ever drift, the code is a bug,
not this doc.

Two content sources implement this model: `src/lib/content/wordpress.ts` (**active** as of Phase 3
— see `src/lib/content/index.ts`) and `src/lib/content/mock.ts` (kept fully maintained for local
development/testing). See `docs/acf-gap-analysis.md` for the real WordPress field mapping and
current data quality.

---

## BlogPost

| Field            | Type                                     | Required           | Purpose                                                                                                                                                                         | Frontend usage                                                                        |
| ---------------- | ---------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `id`             | `number`                                 | Yes                | Stable identifier                                                                                                                                                               | React/Astro keys, exclude-self in related posts                                       |
| `slug`           | `string`                                 | Yes                | URL segment                                                                                                                                                                     | Route generation (`/blog/[slug]/`)                                                    |
| `title`          | `string`                                 | Yes                | Article headline                                                                                                                                                                | `<h1>`, card titles, `<title>` fallback                                               |
| `excerpt`        | `string`                                 | Yes                | Short summary, plain text                                                                                                                                                       | Card body, meta description fallback, breadcrumb                                      |
| `content`        | `string \| null`                         | No                 | Full article body, rendered HTML                                                                                                                                                | Article body (`prose-article`)                                                        |
| `featuredImage`  | `FeaturedImage \| null`                  | No                 | Hero/card image                                                                                                                                                                 | Detail hero, `BlogCard`, `FeaturedArticle`, OG image fallback                         |
| `author`         | `Author \| null`                         | No                 | Byline                                                                                                                                                                          | Header byline, `AuthorCard`, Article schema                                           |
| `publishedAt`    | `string` (ISO 8601)                      | Yes                | Original publish date                                                                                                                                                           | Header, `BlogCard`, Article schema `datePublished`                                    |
| `updatedAt`      | `string` (ISO 8601)                      | Yes                | Last modified date                                                                                                                                                              | Header (shown only if different from `publishedAt`), Article schema `dateModified`    |
| `category`       | `Category \| null`                       | No                 | Primary taxonomy                                                                                                                                                                | Badge, category filter, breadcrumb                                                    |
| `tags`           | `Tag[]`                                  | Yes (may be empty) | Secondary taxonomy                                                                                                                                                              | Reserved — not yet rendered in Phase 2 templates                                      |
| `readingTime`    | `number \| null` (minutes)               | No                 | Estimated reading time                                                                                                                                                          | Header, `BlogCard`                                                                    |
| `featured`       | `boolean`                                | Yes                | Marks a post for the listing hero slot                                                                                                                                          | `BlogListingView` featured article selection                                          |
| `editorNote`     | `string \| null`                         | No                 | Short editorial callout, distinct from body                                                                                                                                     | `Callout` at top of article                                                           |
| `directAnswer`   | `string \| null`                         | No                 | Concise, standalone answer to the article's core question (AEO)                                                                                                                 | `QuickAnswer` "Quick Answer" block                                                    |
| `keyTakeaways`   | `string[]`                               | Yes (may be empty) | Bullet summary (AEO)                                                                                                                                                            | `QuickAnswer` "Key Takeaways" list                                                    |
| `importantFacts` | `string[]`                               | Yes (may be empty) | Standalone factual claims worth surfacing                                                                                                                                       | Sidebar "Key facts" panel                                                             |
| `definitions`    | `Definition[]` (`{term, definition}`)    | Yes (may be empty) | Glossary-style term definitions                                                                                                                                                 | Sidebar "Key terms" panel                                                             |
| `faq`            | `InlineFAQItem[]` (`{question, answer}`) | Yes (may be empty) | Article-scoped Q&A authored directly on the post (maps to WordPress's fixed `faq_question_N`/`faq_answer_N` ACF fields)                                                         | End-of-article `FAQSection` ("Frequently asked questions"), optional `FAQPage` schema |
| `relatedFAQs`    | `FAQ[]`                                  | Yes (may be empty) | FAQ CPT entries explicitly linked via WordPress's `related_faqs` relationship field — added in Phase 3, a genuine WordPress-driven requirement (see `docs/acf-gap-analysis.md`) | End-of-article `FAQSection` ("Related questions"), included in `FAQPage` schema       |
| `url`            | `string`                                 | Yes                | Absolute-path route                                                                                                                                                             | Links, canonical fallback                                                             |
| `seo`            | `SEOData`                                | Yes                | See below                                                                                                                                                                       | `<SEO>`, `articleSchema()`                                                            |

## FAQ

| Field              | Type               | Required           | Purpose                                               | Frontend usage                                            |
| ------------------ | ------------------ | ------------------ | ----------------------------------------------------- | --------------------------------------------------------- |
| `id`               | `number`           | Yes                | Stable identifier                                     | Accordion panel/button ids                                |
| `slug`             | `string`           | Yes                | URL segment (for a future dedicated FAQ detail route) | Not yet routed in Phase 2 — FAQs render inline on `/faq/` |
| `question`         | `string`           | Yes                | The question text                                     | Accordion trigger, Article schema                         |
| `answer`           | `string \| null`   | No                 | Rendered HTML answer                                  | Accordion panel                                           |
| `shortAnswer`      | `string \| null`   | No                 | One-line condensed answer                             | Reserved — not yet rendered in Phase 2 templates          |
| `order`            | `number`           | Yes                | Manual display order within a category                | Sort order on `/faq/`                                     |
| `category`         | `Category \| null` | No                 | Groups FAQs into sections                             | `/faq/` section headings, jump nav                        |
| `relatedPostSlugs` | `string[]`         | Yes (may be empty) | Cross-links to relevant blog posts                    | Reserved — not yet rendered in Phase 2 templates          |
| `seo`              | `SEOData`          | Yes                | See below                                             | Reserved for a future FAQ detail route                    |

## Author

| Field       | Type             | Required           | Purpose                                                                                                    |
| ----------- | ---------------- | ------------------ | ---------------------------------------------------------------------------------------------------------- |
| `id`        | `number`         | Yes                | Stable identifier                                                                                          |
| `name`      | `string`         | Yes                | Display name                                                                                               |
| `slug`      | `string`         | Yes                | URL segment for author archive                                                                             |
| `role`      | `string \| null` | No                 | Editorial byline role (e.g. "Senior Recruitment Specialist") — distinct from any WordPress capability role |
| `bio`       | `string`         | Yes (may be empty) | Short biography                                                                                            |
| `avatarUrl` | `string \| null` | No                 | Avatar image                                                                                               |
| `url`       | `string`         | Yes                | Author archive/profile URL on this site                                                                    |
| `socialUrl` | `string \| null` | No                 | External profile link (e.g. LinkedIn) shown on `AuthorCard`                                                |

## Category / Tag

| Field                     | Type     | Purpose                                                                          |
| ------------------------- | -------- | -------------------------------------------------------------------------------- |
| `id`                      | `number` | Stable identifier                                                                |
| `name`                    | `string` | Display label                                                                    |
| `slug`                    | `string` | URL segment                                                                      |
| `count` _(Category only)_ | `number` | Number of published items — used to hide empty categories in future filtering UI |

## SEOData

Built by `normalizeSEO()` / `defaultSEO()` in `src/lib/seo/normalize.ts`, consumed by `<SEO>`.

| Field                                                  | Type                                   | Purpose                                                                                   |
| ------------------------------------------------------ | -------------------------------------- | ----------------------------------------------------------------------------------------- |
| `title`                                                | `string`                               | `<title>` — from AIOSEO if set, else the entity's own title                               |
| `description`                                          | `string`                               | Meta description — from AIOSEO if set, else `excerpt`/derived text                        |
| `canonicalUrl`                                         | `string`                               | Always computed from the Astro site URL + path — never from WordPress/AIOSEO's own domain |
| `robots`                                               | `string`                               | Robots directive                                                                          |
| `ogTitle` / `ogDescription` / `ogImage`                | `string` / `string` / `string \| null` | Open Graph tags                                                                           |
| `twitterTitle` / `twitterDescription` / `twitterImage` | `string` / `string` / `string \| null` | Twitter/X card tags                                                                       |

---

## Fields with no current WordPress equivalent

`readingTime` (computable from content — no ACF needed), `featured`, `editorNote`,
`directAnswer`, `keyTakeaways`, `importantFacts`, `definitions`, `faq` (inline), `shortAnswer`,
`relatedPostSlugs`, `role` and `socialUrl` on `Author`. See `docs/wordpress-acf-fields.md` for the
ACF field specification to add these.

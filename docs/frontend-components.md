# Frontend Components

Reference for the Phase 2 component library. All components are `.astro`, server-rendered, with
one small vanilla-JS island (`FAQAccordion`'s toggle script) — no client-side framework.

## Typography — `src/components/typography/`

| Component | Props                                                                                     | Notes                                                                                  |
| --------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `Heading` | `as: 'h1'\|'h2'\|'h3'\|'h4'` (required), `size?` (same union, defaults to `as`), `class?` | `size` lets you use an `h2` styled as an `h3` etc., without breaking heading hierarchy |
| `Text`    | `as?: 'p'\|'span'\|'div'`, `variant?: 'lead'\|'body'\|'small'\|'caption'`, `class?`       |                                                                                        |

## Layout — `src/components/ui/`

| Component   | Props                                                                                                                                       | Notes                                                        |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `Container` | `size?: 'default'\|'narrow'\|'wide'`, `class?`                                                                                              | Max-width + responsive horizontal padding                    |
| `Section`   | `background?: 'default'\|'surface'\|'brand'`, `spacing?: 'default'\|'compact'\|'none'`, `containerSize?`, `as?: 'section'\|'div'`, `class?` | Wraps `Container` — the standard page-section building block |

## UI primitives — `src/components/ui/`

| Component         | Props                                                                                   | Notes                                                                                                     |
| ----------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `Button`          | `href?`, `variant?: 'primary'\|'secondary'\|'ghost'`, `size?: 'default'\|'sm'`, `type?` | Renders `<a>` if `href` given, else `<button>`                                                            |
| `Badge`           | `href?`, `variant?: 'brand'\|'accent'\|'neutral'`                                       | Category pills                                                                                            |
| `Card`            | `href?`, `hoverable?`                                                                   | Renders `<a>` if `href` given, else `<div>`                                                               |
| `Divider`         | `class?`                                                                                | Styled `<hr>`                                                                                             |
| `ResponsiveImage` | `image: FeaturedImage`, `sizes?`, `loading?`, `fetchpriority?`, `class?`                | Builds `srcset` from `FeaturedImage.sizes`; set `loading="eager"` + `fetchpriority="high"` for LCP images |

## Content — `src/components/content/`

| Component         | Props                                                      | Notes                                                               |
| ----------------- | ---------------------------------------------------------- | ------------------------------------------------------------------- |
| `AuthorCard`      | `author: Author`, `variant?: 'default'\|'compact'`         |                                                                     |
| `RelatedPosts`    | `posts: BlogPost[]`, `heading?`                            | Grid of compact `BlogCard`s                                         |
| `TableOfContents` | `headings: TocHeading[]`                                   | Get `headings` from `extractHeadings()` in `src/lib/content/toc.ts` |
| `Callout`         | `variant?: 'info'\|'tip'\|'warning'`, `title?`, `class?`   | Left-border highlight box                                           |
| `QuickAnswer`     | `directAnswer?: string \| null`, `keyTakeaways?: string[]` | The AEO "Quick Answer" block                                        |

## Blog — `src/components/blog/`

| Component         | Props                                                                       | Notes                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `BlogCard`        | `post: BlogPost`, `variant?: 'default'\|'compact'`                          | Grid card                                                                                                                      |
| `FeaturedArticle` | `post: BlogPost`                                                            | Large hero-style card for the listing's featured slot                                                                          |
| `BlogListingView` | `posts`, `pagination`, `categories`, `activeCategorySlug?`, `featuredPost?` | The full listing page body — shared by `/blog/`, `/blog/page/[page]/`, `/blog/category/[slug]/` so they don't duplicate markup |

## FAQ — `src/components/faq/`

| Component      | Props                                                                   | Notes                                                                                                                                                                                                                                            |
| -------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `FAQAccordion` | `items: {id, question, answer}[]`                                       | Native `<button aria-expanded aria-controls>` disclosure pattern; one small vanilla-JS script (event delegation, no framework); keyboard-operable via native button semantics                                                                    |
| `FAQSection`   | `heading?`, `intro?`, `items: {id, question, answer}[]`, `viewAllHref?` | Wraps `FAQAccordion` with a heading — the reusable block for embedding FAQs on any page (homepage, service pages, blog posts). Callers map `FAQ[]` or a `BlogPost.faq` array into the `{id, question, answer}` shape — trivial one-line `.map()` |

## Navigation — `src/components/navigation/`

| Component     | Props                                                            | Notes                                                                                             |
| ------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `Breadcrumbs` | `items: {name, url}[]`                                           | Semantic `<nav aria-label="Breadcrumb">`; pair with `breadcrumbSchema()`                          |
| `CategoryNav` | `categories: Category[]`, `activeSlug?`, `basePath`, `allLabel?` | Cross-page category filter pills (blog listing pattern — links to `${basePath}category/${slug}/`) |
| `Pagination`  | `pagination: Pagination`, `basePath`                             | Numbered pagination with prev/next and ellipsis gaps; links to `${basePath}page/${n}/`            |

## SEO — `src/components/seo/` _(Phase 1, unchanged)_

`SEO`, `Canonical`, `StructuredData` — see `README.md` §9.

## Utilities

| Function                                                                                             | File                        | Purpose                                                            |
| ---------------------------------------------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------ |
| `formatDate`, `formatReadingTime`                                                                    | `src/lib/content/format.ts` | Display formatting                                                 |
| `extractHeadings`, `addHeadingIds`                                                                   | `src/lib/content/toc.ts`    | Table-of-contents support — regex-based, no HTML parser dependency |
| `organizationSchema`, `websiteSchema`, `breadcrumbSchema`, `articleSchema`, `faqPageSchema`, `graph` | `src/lib/seo/schema.ts`     | JSON-LD builders                                                   |

## Design tokens

Defined in `src/styles/global.css` via Tailwind v4's `@theme`: `brand-50…950` (deep navy),
`accent-100…600` (warm amber), plus `surface` (warm off-white section background). Article body
typography uses `@tailwindcss/typography`'s `.prose` classes, customized to the brand palette via
the `.prose-article` class (see `global.css`).

No brand guidelines exist yet — this palette is a deliberate placeholder choice for a professional
India↔Germany recruitment brand, not final. Swap the token values in `global.css` once real brand
assets are provided; no component changes needed since they all reference tokens, not hard-coded colors.

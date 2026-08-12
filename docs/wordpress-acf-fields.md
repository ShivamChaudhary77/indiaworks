# WordPress + ACF Field Requirements (Phase 2 proposal)

> **Superseded by what was actually built.** This was written in Phase 2, before any WordPress
> configuration existed, as a proposed specification. WordPress was then configured independently
> with a different (simpler) set of fields — see **`docs/acf-gap-analysis.md`** for what actually
> exists, how it maps to the frontend, and which of the fields proposed below were _not_ built
> (they're listed there as future CMS improvements, not invented or auto-created). Kept here for
> historical context on the original AEO field thinking.

This documents exactly what needs to be configured in WordPress to make `src/lib/content/wordpress.ts`
a complete implementation of `docs/content-model.md`. **Nothing here has been created in WordPress** —
this is the specification to implement once the frontend templates (built in Phase 2) are approved.

## Principles

- **Use native WordPress fields where they already exist**: title, slug, publish date, modified
  date, author, featured image, content body, categories. Do not shadow these with ACF fields.
- **Use AIOSEO for all SEO metadata** (title/description/canonical/OG/Twitter/schema) — confirmed
  working via the `aioseo_head_json` REST field in Phase 1. Do not create ACF fields that duplicate it.
- **Use ACF only for the editorial/AEO fields that have no native or AIOSEO equivalent.**

---

## Prerequisite: fix REST exposure on existing post types

Carried over from Phase 1 and still required before the WordPress content source can be switched on:

1. Add **`editor`** support to the `blog` and `faq` post types (their REST responses currently omit
   `content` entirely). This is likely a checkbox in whichever plugin registered them (e.g. Custom
   Post Type UI → Additional Supports → Editor).
2. Add **`page-attributes`** support to `faq`, so `menu_order` (used for `FAQ.order`) is exposed and
   `orderby=menu_order` is accepted by the REST API.
3. Set real author **display names** (Users → Profile) — currently the raw admin email.

---

## ACF Field Group: Blog Editorial

**Location:** Post Type = `blog`

| Field Label      | ACF Name      | Type       | Required | Default | Purpose                                                    | Frontend usage                     |
| ---------------- | ------------- | ---------- | -------- | ------- | ---------------------------------------------------------- | ---------------------------------- |
| Featured Article | `featured`    | True/False | No       | `false` | Marks a post to appear in the blog listing's featured slot | `BlogListingView` featured article |
| Editor's Note    | `editor_note` | Textarea   | No       | —       | Short editorial callout shown above the article body       | `Callout` (variant="tip")          |

## ACF Field Group: Blog AEO

**Location:** Post Type = `blog`

| Field Label     | ACF Name          | Type                                                         | Required | Default | Purpose                                                     | Frontend usage                                      |
| --------------- | ----------------- | ------------------------------------------------------------ | -------- | ------- | ----------------------------------------------------------- | --------------------------------------------------- |
| Direct Answer   | `direct_answer`   | Textarea                                                     | No       | —       | A concise, standalone answer to the article's core question | Blog Detail → "Quick Answer" block                  |
| Key Takeaways   | `key_takeaways`   | Repeater → Text subfield (`point`)                           | No       | —       | Bullet summary of the article                               | Blog Detail → "Key Takeaways" list                  |
| Important Facts | `important_facts` | Repeater → Text subfield (`fact`)                            | No       | —       | Standalone factual claims worth surfacing outside the prose | Sidebar "Key facts" panel                           |
| Definitions     | `definitions`     | Repeater → Text (`term`) + Textarea (`definition`) subfields | No       | —       | Glossary-style term definitions                             | Sidebar "Key terms" panel                           |
| Article FAQ     | `article_faq`     | Repeater → Text (`question`) + Textarea (`answer`) subfields | No       | —       | Article-scoped Q&A, distinct from the FAQ post type         | End-of-article FAQ block, optional `FAQPage` schema |

## ACF Field Group: Blog Relationships _(optional / future)_

**Location:** Post Type = `blog`

| Field Label            | ACF Name                 | Type                              | Required | Default | Purpose                        | Frontend usage                                                                                |
| ---------------------- | ------------------------ | --------------------------------- | -------- | ------- | ------------------------------ | --------------------------------------------------------------------------------------------- |
| Related Posts Override | `related_posts_override` | Relationship (post type = `blog`) | No       | —       | Manually curated related posts | Overrides the automatic same-category related-posts logic in `getRelatedPosts()` when present |

Not required for Phase 2/3 — the current same-category matching in `src/lib/wordpress/posts.ts`
works without it. Add only if editors need manual control over related-article picks.

---

## FAQ post type

Question and answer use **native fields** — no ACF needed:

- Question → post `title`
- Answer → post `content` (requires the `editor` support fix above)
- Category → the shared `category` taxonomy (or a new dedicated `faq_category` taxonomy — see below)
- Display order → `menu_order` (requires the `page-attributes` support fix above)

**ACF Field Group** — Location: Post Type = `faq`

| Field Label   | ACF Name        | Type                              | Required | Default | Purpose                            | Frontend usage                                              |
| ------------- | --------------- | --------------------------------- | -------- | ------- | ---------------------------------- | ----------------------------------------------------------- |
| Short Answer  | `short_answer`  | Text                              | No       | —       | One-line condensed answer          | Reserved for a future condensed FAQ list view               |
| Related Posts | `related_posts` | Relationship (post type = `blog`) | No       | —       | Cross-links to relevant blog posts | Reserved for a future "related articles" block on FAQ items |

### Dedicated FAQ taxonomy (recommended, not yet created)

The `faq` post type currently shares the `category` taxonomy with `blog`, which mixes blog topics
(e.g. "Ratgeber") with FAQ topics (e.g. "Pricing & Fees"). Create a dedicated `faq_category`
taxonomy registered on `faq` only, with REST exposed, once real FAQ content is being authored.

---

## ACF Field Group: Author

**Location:** User Form (all users, or restricted to specific roles)

| Field Label        | ACF Name         | Type | Required | Default | Purpose                                                                                                                        | Frontend usage                   |
| ------------------ | ---------------- | ---- | -------- | ------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| Editorial Role     | `editorial_role` | Text | No       | —       | Byline role shown under the author's name (e.g. "Senior Recruitment Specialist") — distinct from the WordPress capability role | `AuthorCard`, article header     |
| Social Profile URL | `social_url`     | URL  | No       | —       | External profile link (e.g. LinkedIn)                                                                                          | `AuthorCard` "View profile" link |

---

## Summary: what stays native vs. AIOSEO vs. ACF

| Data                                                                 | Source                                                |
| -------------------------------------------------------------------- | ----------------------------------------------------- |
| Title, slug, dates, author, featured image, content body, categories | Native WordPress                                      |
| SEO title, description, canonical, OG/Twitter tags, base schema      | AIOSEO (`aioseo_head_json`)                           |
| FAQ ordering                                                         | Native `menu_order` (needs `page-attributes` support) |
| Everything in the "Blog Editorial" and "Blog AEO" tables above       | ACF                                                   |
| Author role/social link                                              | ACF (User Form)                                       |

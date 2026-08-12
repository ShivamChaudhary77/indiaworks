# ACF Gap Analysis (Phase 3)

Audit of the **actual** WordPress + ACF configuration against the frontend content model in
`docs/content-model.md`. This supersedes the Phase 2 proposal in `docs/wordpress-acf-fields.md`,
which guessed at field names before any WordPress configuration existed — the real implementation
differs from that guess in several ways, documented below.

**Status: live and verified.** ACF's "Show in REST API" is now enabled on both field groups
("Blog", "FAQs") and confirmed against real data — 41 blog posts and 1 FAQ. `src/lib/content/index.ts`
now exports `wordpressContentSource` as the active content source; `mockContentSource` remains
available and fully maintained for local development.

---

## 1. WordPress API audit

| Endpoint                                 | Confirmed live     | Notes                                                                                                                                                                     |
| ---------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /wp-json/wp/v2/blogs`               | Yes                | REST base is `blogs` (changed from `blog` in Phase 1/2)                                                                                                                   |
| `GET /wp-json/wp/v2/faqs`                | Yes                | REST base is `faqs` (changed from `faq` mid-Phase-3) — **1 published entry** (`test-faq-1`, clearly placeholder/test content, not real FAQ copy)                          |
| `GET /wp-json/wp/v2/categories`, `/tags` | Yes                | `blog` now supports `post_tag`; wired up this phase (`src/lib/wordpress/tags.ts`), memoized per-process to avoid refetching on every page (`getCategories()`/`getTags()`) |
| `blog` post type `supports`              | Yes                | Includes `editor`, `excerpt`, `thumbnail`, `page-attributes` — all missing in Phase 1/2                                                                                   |
| `faq` post type `supports`               | Yes                | Still only `title`, `author`, `revisions` — no `editor`, no `page-attributes`                                                                                             |
| `acf` field on `/blogs` and `/faqs`      | **Yes, populated** | Confirmed live: real German-language `blog_content` on every post, `blog_summary` on 2/41, `answer`/`short_answer` on the 1 FAQ                                           |
| ACF-specific REST namespace              | No                 | Not registered — ACF's native REST field (`acf`) is the only exposure path, which is sufficient                                                                           |

## 2. ACF → Frontend mapping (verified against real data)

| ACF Field                                                         | Real data found                                                                                         | Adapter                                                                                                    | Frontend Model                                                                                                                                                                                                                                                                                                                 |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `blog_summary` (WYSIWYG)                                          | Populated on **2 of 41** posts; empty string on the rest                                                | `normalizePost()` in `src/lib/wordpress/posts.ts` via `getAcf()`/`nonEmpty()` (`src/lib/wordpress/acf.ts`) | `BlogPost.excerpt` (stripped to plain text). Falls back to native `excerpt.rendered`, which is also empty for every post, so 39/41 posts render with no excerpt — UI updated this phase to hide the excerpt line entirely when empty (`BlogCard`, `FeaturedArticle`, blog detail header)                                       |
| `blog_content` (WYSIWYG)                                          | **Populated on all 41 posts** — real German long-form HTML (headings, lists, tables, links)             | Same                                                                                                       | `BlogPost.content` — this is the actual article body rendering correctly with full formatting preserved (verified visually)                                                                                                                                                                                                    |
| `related_faqs` (Relationship → `faq`, object format, min 3/max 6) | **`null` on all 41 posts** (not `false` as originally assumed — type fixed in `src/types/wordpress.ts`) | `extractRelatedFaqs()` + `normalizeRelatedFaq()` in `posts.ts`                                             | `BlogPost.relatedFAQs: FAQ[]` — always `[]` currently. Expected: with min 3/max 6 required and only 1 FAQ existing, no post can satisfy this field yet. The embedded-object parsing logic is written and defensive but **not yet exercised against real populated data** — revisit once ≥3 FAQs exist and an editor links some |
| `faq_question_1..4` / `faq_answer_1..4` (Text)                    | **Empty on all 41 posts**                                                                               | `extractInlineFaq()` in `posts.ts` — only includes complete question+answer pairs                          | `BlogPost.faq: InlineFAQItem[]` — always `[]` currently                                                                                                                                                                                                                                                                        |
| `short_answer` (WYSIWYG, on `faq`)                                | Populated on the 1 test FAQ (`"Test short description"`)                                                | `normalizeFAQ()` in `src/lib/wordpress/faqs.ts`                                                            | `FAQ.shortAnswer` — confirmed working                                                                                                                                                                                                                                                                                          |
| `answer` (WYSIWYG, on `faq`)                                      | Populated on the 1 test FAQ (`"test answers - 1"`)                                                      | Same — native `content.rendered` fallback unused since ACF `answer` is present                             | `FAQ.answer` — confirmed working, verified via live accordion interaction (click → expands → shows correct text)                                                                                                                                                                                                               |

## 3. Existing fields

| Content                                                     | Field                               | Type         | Used by frontend?   | Status                                                                                                                       |
| ----------------------------------------------------------- | ----------------------------------- | ------------ | ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Blog title, slug, dates, author, featured image, categories | native                              | various      | Yes                 | **Working**, verified across all 41 posts                                                                                    |
| Blog tags                                                   | native `post_tag`                   | taxonomy     | Yes                 | **Working** (newly wired this phase)                                                                                         |
| Blog summary                                                | ACF `blog_summary`                  | WYSIWYG      | Yes → `excerpt`     | **Working**, but sparse data (2/41 posts) — see §5                                                                           |
| Blog content                                                | ACF `blog_content`                  | WYSIWYG      | Yes → `content`     | **Working**, fully populated (41/41 posts)                                                                                   |
| Blog related FAQs                                           | ACF `related_faqs`                  | Relationship | Yes → `relatedFAQs` | **Working but unexercised** — 0/41 posts populated (blocked by the 1-FAQ dataset + min-3 constraint)                         |
| Blog fixed FAQ pairs                                        | ACF `faq_question_N`/`faq_answer_N` | Text         | Yes → `faq`         | **Working but unused** — 0/41 posts populated                                                                                |
| FAQ question                                                | native `title`                      | text         | Yes                 | **Working**                                                                                                                  |
| FAQ short answer                                            | ACF `short_answer`                  | WYSIWYG      | Yes → `shortAnswer` | **Working**, verified                                                                                                        |
| FAQ answer                                                  | ACF `answer`                        | WYSIWYG      | Yes → `answer`      | **Working**, verified via interaction test                                                                                   |
| FAQ ordering                                                | native `menu_order`                 | integer      | Yes → `order`       | Exists on `blog`; still missing on `faq` (no `page-attributes`) — moot with only 1 FAQ                                       |
| FAQ categories                                              | native `category` taxonomy          | taxonomy     | Yes                 | **Working** — the 1 test FAQ is filed under the "Blogs" category (shared taxonomy, same caveat as Phase 1/2 — see README §6) |

## 4. Missing fields

Not created automatically, per instructions — reported as future CMS improvements only:

| Requirement                                                   | Why needed                                                                                                                                                                                                   | Priority                 | Recommended solution                                                                                                                                                                             |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Direct answer / key takeaways / important facts / definitions | No WordPress source at all — `QuickAnswer` and the sidebar "Key facts"/"Key terms" panels never render for real content (confirmed: they correctly render _nothing_, not an empty box, on all 41 real posts) | Medium                   | Add new ACF fields on `blog` if editorial wants to author them explicitly. `blog_summary`, where populated, is a reasonable starting point for a basic quick-answer, but only 2/41 posts have it |
| Featured-post flag                                            | `BlogPost.featured` has no source — `getFeaturedPosts()` always returns `[]`, confirmed live (blog listing shows no featured slot)                                                                           | Low                      | Simple ACF True/False field, or a category/tag convention                                                                                                                                        |
| Editor's note                                                 | No source                                                                                                                                                                                                    | Low                      | ACF Textarea field if wanted                                                                                                                                                                     |
| Author role / social link                                     | No source — `AuthorCard` renders without a byline role or profile link                                                                                                                                       | Low-medium (GEO/E-E-A-T) | ACF User Form fields                                                                                                                                                                             |
| FAQ `page-attributes` support                                 | Can't honor manual FAQ ordering                                                                                                                                                                              | Low — moot with 1 FAQ    | One-checkbox change, same as already done for `blog`                                                                                                                                             |

## 5. Redundant / overlapping fields — resolved (with real data)

**`faq_question_1-4`/`faq_answer_1-4` vs. `related_faqs`.**

Confirmed against all 41 real posts: **neither mechanism is currently used by any post.** This
answers the Step 5 question directly — there's no existing content to migrate or worry about
conflicting. Recommendation stands as proposed: since `related_faqs` is the more flexible,
reusable mechanism (not capped at 4, connects to real independent FAQ entries), it should become
the primary path once the FAQ dataset grows past the 1 test record. The fixed 4-field mechanism can
be deprecated with zero data-migration cost whenever the team decides — nothing currently depends
on it. Not removed this phase per instructions; the adapter still reads both and the frontend
renders them as distinct, clearly-labeled sections ("Frequently asked questions" vs.
"Related questions") so nothing is silently dropped if either gets used later.

## 6. SEO / AEO / GEO — verified against real content

- **SEO**: AIOSEO continues as the source. Verified live: `<title>` and canonical render correctly
  for real posts (e.g. canonical `http://localhost:4321/blog/ratgeber-anabin-erklaert/`, **not**
  the WordPress domain). Breadcrumb and Article schema confirmed present in page output.
- **AEO**: `QuickAnswer` and sidebar panels correctly render nothing (not an empty container) for
  all 41 real posts, since none have AEO field data — see §4.
- **GEO**: `articleSchema()`/`organizationSchema()` unaffected by this phase. Author name quality
  is still the open item — real posts show `shivam.kumar@oslohq.com` as the byline (README §6,
  unchanged from Phase 1).

## 7. Data privacy

The WordPress author REST response (`_embedded.author`) exposes only `id`, `name`, `slug`, `link`,
`avatar_urls` — no email, login, or capability data reaches the frontend. `normalizeAuthor()`
(`src/lib/wordpress/author.ts`) only reads those same public fields. Verified unchanged this phase.

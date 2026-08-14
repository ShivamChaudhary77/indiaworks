# Homepage ACF Fields

Documents `acf-json/group_homepage_fields.json` — the ACF field group for the homepage, generated
from `docs/existing-site-audit.md` (real content) and the current Astro implementation
(`src/pages/index.astro`, `src/components/sections/*`, `src/data/homepage/*`, `src/types/marketing.ts`).

**This file has not been imported into WordPress by me.** Nothing in WordPress, ACF, or Astro was
modified directly by me to produce it.

## ⚠ Revision history — v1 caused a fatal error, fixed in v2

The first version of this field group used ACF's `Repeater` field type for every repeatable list
(services, process steps, trust bar items, etc.). **`Repeater` is an ACF PRO-only field type.**
This WordPress install only has ACF Free active, so `Repeater` doesn't exist there — importing
that version crashed the site with a fatal error ("Call to a member function
`format_value_for_rest()` on null") on every post-edit screen, because WordPress's REST layer
couldn't find a handler for the unregistered field type.

**Fix applied:** every `Repeater` was replaced with a **fixed set of numbered `Group` fields**
(`item_1`, `item_2`, ... `item_N`) — `Group` is a free-tier ACF field type, so this is fully
compatible with ACF Free. The trade-off: editors get a fixed number of slots instead of an
add/remove-able list. Slot counts match the real content found in the audit (e.g. exactly 6
service slots for the 6 real services); a couple of sections have one extra optional slot. If ACF
PRO is installed later, these can be converted to true Repeaters without changing the content
already entered — the sub-field structure is identical either way.

**If you already imported the broken v1 file**: go to **Custom Fields → Field Groups → Homepage**
and re-import/sync this corrected version (same field group key, `group_hp_homepage_fields`, so it
updates in place rather than creating a duplicate).

---

## Field reference

| Section                     | Field                                       | Type                       | Required           | Default source                                                                                                     | Frontend component                                 |
| --------------------------- | ------------------------------------------- | -------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| Hero                        | Eyebrow                                     | Text                       | No                 | Real site (homepage hero)                                                                                          | `Hero.astro`                                       |
| Hero                        | Heading                                     | Text                       | Yes                | Real site                                                                                                          | `Hero.astro`                                       |
| Hero                        | Description                                 | Textarea                   | Yes                | Real site                                                                                                          | `Hero.astro`                                       |
| Hero                        | Primary CTA (Link + Style)                  | Group                      | Yes                | Label: real site; URL: Astro's actual `/contact/` route (old site used a popup, not representable as a plain link) | `Hero.astro`                                       |
| Hero                        | Secondary CTA (Link + Style)                | Group                      | No                 | Empty — old site's hero has no clear secondary CTA                                                                 | `Hero.astro`                                       |
| Hero                        | Image                                       | Image                      | Yes                | Empty — needs upload                                                                                               | `Hero.astro`                                       |
| Certification Strip _(new)_ | Statement                                   | Text                       | No                 | Real site                                                                                                          | _None yet_                                         |
| Certification Strip _(new)_ | Logo                                        | Image                      | No                 | Empty — needs upload                                                                                               | _None yet_                                         |
| Stats _(new)_               | Stat 1, Stat 2 (value, label)               | Group ×2                   | No                 | Real site: 650+ placements, 93% success rate                                                                       | _None yet_                                         |
| Trust Bar                   | Item 1–4 (label, icon)                      | Group ×4 (item 4 optional) | Items 1–3 required | Real site's 3 hero checkmarks, remapped to the frontend's 5-icon set                                               | `TrustBar.astro`                                   |
| Services                    | Section Heading                             | Text                       | Yes                | Real site                                                                                                          | `ServiceGrid.astro`                                |
| Services                    | Section Description                         | Textarea                   | No                 | Real site                                                                                                          | `ServiceGrid.astro`                                |
| Services                    | Service 1–6 (icon, title, description, CTA) | Group ×6                   | Yes                | Real site's 6 services (fetched in full — see note below)                                                          | `ServiceGrid.astro`/`ServiceCard.astro`            |
| Services                    | "View all" Link                             | Link                       | No                 | Label from real site; URL empty (target page not confirmed)                                                        | _Not currently rendered — see note_                |
| Partner Spotlight _(new)_   | Eyebrow, Heading, Description               | Text/Textarea              | No                 | Real site (Magic Billion)                                                                                          | _None yet_                                         |
| Partner Spotlight _(new)_   | Highlight 1–3                               | Group ×3                   | Yes                | Real site (3 items)                                                                                                | _None yet_                                         |
| Partner Spotlight _(new)_   | CTA, Image                                  | Group, Image               | No                 | Label from real site; URL/image empty                                                                              | _None yet_                                         |
| Why Us _(new)_              | Eyebrow, Heading                            | Text                       | No                 | Real site                                                                                                          | _None yet_                                         |
| Why Us _(new)_              | Item 1–3 (title, description)               | Group ×3                   | Yes                | Real site (3 items)                                                                                                | _None yet_                                         |
| Why Us _(new)_              | CTA                                         | Group                      | No                 | Label from real site; URL empty                                                                                    | _None yet_                                         |
| Audience                    | Heading                                     | Text                       | Yes                | **Astro mock** (no real-site equivalent — see note)                                                                | `AudienceSection.astro`                            |
| Audience                    | Item 1–2 (title, description, CTA)          | Group ×2                   | Yes                | **Astro mock**                                                                                                     | `AudienceSection.astro`                            |
| Process                     | Heading                                     | Text                       | Yes                | Real site (`/fuer-unternehmen/prozess/`)                                                                           | `ProcessSteps.astro`                               |
| Process                     | Step 1–6 (title, description)               | Group ×6                   | Yes                | Real site's detailed 6-step process                                                                                | `ProcessSteps.astro`                               |
| Testimonial _(new)_         | Quote, Author Name, Author Role             | Text/Textarea              | No                 | Real site (Sabine Grom, Emil Steidle GmbH)                                                                         | _None yet_                                         |
| Press Mentions _(new)_      | Heading                                     | Text                       | No                 | Real site                                                                                                          | _None yet_                                         |
| Press Mentions _(new)_      | Logo 1–5 (name, image)                      | Group ×5                   | No                 | Real site (5 outlets; images need upload)                                                                          | _None yet_                                         |
| Featured Content            | Section Heading                             | Text                       | No                 | Astro's current literal ("Latest insights")                                                                        | `FeaturedContent.astro` (heading only — see below) |
| Final CTA                   | Heading, Description                        | Text/Textarea              | Yes/No             | Real site (repeated pattern across pages)                                                                          | `CTASection.astro`                                 |
| Final CTA                   | CTA (Link + Style)                          | Group                      | Yes                | Label from real site; URL: Astro's `/contact/`                                                                     | `CTASection.astro`                                 |

## Reused from existing Blog/FAQ content — no new fields

- **Featured Content**: `FeaturedContent.astro` calls `content.getPosts({ perPage: 3 })` directly —
  the latest 3 posts from the existing Blog post type (`/wp-json/wp/v2/blogs`), automatically, with
  no manual selection in the current implementation. Only the section **heading** got a field;
  post content itself is not duplicated here. If editorial curation (pinning specific posts) is
  wanted later, add a Relationship field targeting `blog` (free-tier, fine to add) — not done here
  since the current frontend doesn't support it.
- **FAQ Preview**: `FAQPreview.astro` calls `content.getFAQs()` directly (existing FAQ post type,
  `/wp-json/wp/v2/faqs`), sliced to 4, with no manual selection and no heading override in
  `index.astro` (the component's own built-in default is used). **No fields created for this
  section at all** — it's fully automatic today, so per the instructions, no ACF field is required.

## Sections with no ACF fields (intentionally static)

None besides FAQ Preview (see above) — every other section got at least a heading/content field.

## Image fields requiring manual media upload

All image fields (`hero.image`, `certification_strip.logo`, `partner_spotlight.image`,
`press_mentions.logo_1..5.logo`) have **empty default values**. None of the corresponding images
from the old website have been migrated to the new WordPress Media Library, and no media IDs were
fabricated. Upload real images and set each field manually after import.

## Notable content decisions and assumptions

1. **Fixed-slot Groups instead of Repeaters** — see the revision-history note above. This is the
   most impactful assumption in this file; revisit if ACF PRO is ever installed.
2. **Real German content was used as defaults, not Astro's English mock copy**, per the explicit
   instruction priority (existing website → homepage audit → Astro mock only where no real
   equivalent exists). This means the ACF defaults will be in German and richer than what
   currently renders on the Astro homepage (which still shows Phase 4A's English placeholder mock
   data) — they will not visually match until someone wires the Astro homepage to consume real
   WordPress data (a later phase, per the brief's explicit deferral).
3. **Six new sections were added** beyond the 8 sections in the current Astro homepage
   (Certification Strip, Stats, Partner Spotlight, Why Us, Testimonial, Press Mentions), because
   the audit found real content for them and the brief explicitly asked additional existing-site
   sections to be represented. **None of these have a matching Astro component yet** — building
   them is out of scope for this phase and is a concrete next step.
4. **Services**: the real site has 6 services with fully fetched descriptions (re-verified directly
   against the live site during this task, since the original audit's text capture was truncated
   for services 4–6). Icons were remapped from the real site's emoji icons to the frontend's
   5-icon set (`shield`/`users`/`briefcase`/`compass`/`check`); two services share the `briefcase`
   icon since there are 6 services but only 5 available icons.
5. **Process**: defaults use the _detailed 6-step_ process from `/fuer-unternehmen/prozess/`
   (richer content, fits the title/description shape cleanly) rather than the homepage's shallow
   3-step summary (which has no descriptions, just labels). This was flagged as an open question in
   `docs/phase-4-content-mapping.md` and not resolved by this task — using the richer version as
   the default is a reasonable starting point, not a final decision.
6. **Audience section defaults use Astro's existing mock content**, not real-site content, because
   the real site has no employer/candidate framing (it's employer-only throughout) — there's
   nothing real to prioritize over the mock here.
7. **CTA fields use ACF's core Link field** (returns `{title, url, target}`) **plus a separate
   `style` Select field**, per the instruction to prefer Link fields and avoid splitting out
   URL/target unnecessarily — `style` (`primary`/`secondary`/`ghost`) has no Link-field equivalent,
   so it's the one addition needed to match `src/types/marketing.ts`'s `CTA` type exactly.
8. **Location rule**: `page_type == front_page`. No static homepage Page currently exists in
   WordPress (Phase 1 found `show_on_front: "posts"` — WordPress isn't configured with a static
   front page yet, since the actual frontend is entirely Astro-rendered). This rule attaches
   automatically to whichever Page is later set as the static front page — see Manual WordPress
   Steps below. This avoids referencing a WordPress Page ID that doesn't exist yet.
9. **No SEO fields were created.** The instructions say the new site won't use an SEO plugin and
   SEO will be ACF-managed — **this is a notable change from the architecture confirmed working in
   Phase 1–3**, where AIOSEO was installed specifically to expose per-post SEO data via REST and
   is actively used by `src/lib/seo/normalize.ts`. Flagging this directly rather than acting on
   it: worth confirming intentionally before any ACF-based SEO field group is designed, since it
   would mean replacing a working integration.

# Phase 4A — CMS Requirements

Every homepage/global-chrome component built in Phase 4A, with the content it needs. This is the
specification for Phase 4B (WordPress backend setup) — **nothing here has been created in
WordPress**. Everything currently renders from local static config (`src/config/navigation.ts`)
and mock data (`src/data/homepage/*.ts`), matching `src/types/marketing.ts` exactly.

Two sections (Featured Content, FAQ Preview) need **no new CMS work** — they already pull real
data from the existing Blog/FAQ WordPress integration (Phase 3).

---

## Global Header

**Component:** `src/components/layout/Header.astro`

| Field              | Type                      | Required | Repeatable | Notes                                                                         |
| ------------------ | ------------------------- | -------- | ---------- | ----------------------------------------------------------------------------- |
| Logo               | Image or text             | Required | Single     | Currently a text/CSS wordmark (`Logo.astro`) — no logo image asset exists yet |
| Primary navigation | Link group (label + URL)  | Required | Repeatable | Currently 3 static items (`src/config/navigation.ts`)                         |
| Header CTA         | CTA (see CTA model below) | Optional | Single     | Currently links to `/contact/`                                                |

Not relational, not rich text, not image-heavy. Straightforward candidate for a WordPress
**Navigation Menu** (native feature) rather than a custom post type/ACF field group.

## Global Footer

**Component:** `src/components/layout/Footer.astro`

| Field             | Type                                                  | Required | Repeatable                       | Notes                                                                                                                          |
| ----------------- | ----------------------------------------------------- | -------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Brand description | Text                                                  | Required | Single                           | Currently reuses `siteConfig.defaultDescription`                                                                               |
| Footer columns    | Group: heading (text) + links (repeatable link group) | Required | Repeatable (2 columns currently) |                                                                                                                                |
| Social links      | Link group (platform label + URL)                     | Optional | Repeatable                       | **Not rendered** — no real social profiles exist yet (`siteConfig.social` is empty); component already handles this gracefully |
| Copyright line    | Computed (site name + current year)                   | Required | Single                           | No CMS field needed — generated, not authored                                                                                  |

**Not built:** Privacy Policy / Terms of Service links — those pages don't exist yet. Do not add
footer links to non-existent pages; add once the pages themselves are built.

## Hero

**Component:** `src/components/sections/Hero.astro` · **Data:** `src/data/homepage/hero.ts`

| Field         | Type                  | Required | Repeatable |
| ------------- | --------------------- | -------- | ---------- |
| Eyebrow       | Text                  | Optional | Single     |
| Heading (H1)  | Text                  | Required | Single     |
| Description   | Textarea              | Required | Single     |
| Primary CTA   | CTA                   | Required | Single     |
| Secondary CTA | CTA                   | Optional | Single     |
| Image         | Image (with alt text) | Required | Single     |

Single, page-level content — a good fit for an ACF field group on a "Homepage" options page or a
singleton page template, not a repeatable/relational structure.

## Trust Bar

**Component:** `src/components/sections/TrustBar.astro` · **Data:** `src/data/homepage/trustbar.ts`

| Field       | Type                                                    | Required | Repeatable               |
| ----------- | ------------------------------------------------------- | -------- | ------------------------ |
| Trust items | Group: label (text) + icon (select from fixed icon set) | Required | Repeatable (4 currently) |

**Deliberately not backed by numeric stats** (e.g. "500+ placements") — no verified performance
figures exist. If real statistics become available later, add a separate "Stats" field group
rather than repurposing this one; don't retrofit fabricated numbers into it.

## Service Grid

**Component:** `src/components/sections/ServiceGrid.astro` / `ServiceCard.astro` · **Data:** `src/data/homepage/services.ts`

| Field               | Type                                                                          | Required | Repeatable               |
| ------------------- | ----------------------------------------------------------------------------- | -------- | ------------------------ |
| Section heading     | Text                                                                          | Required | Single                   |
| Section description | Textarea                                                                      | Optional | Single                   |
| Service items       | Group: icon (select) + title (text) + description (textarea) + CTA (optional) | Required | Repeatable (4 currently) |

## Audience Section

**Component:** `src/components/sections/AudienceSection.astro` · **Data:** `src/data/homepage/audience.ts`

| Field           | Type                                                          | Required | Repeatable                                     |
| --------------- | ------------------------------------------------------------- | -------- | ---------------------------------------------- |
| Section heading | Text                                                          | Required | Single                                         |
| Audience items  | Group: title (text) + description (textarea) + CTA (optional) | Required | Repeatable (2 currently: employers/candidates) |

## Process Steps

**Component:** `src/components/sections/ProcessSteps.astro` · **Data:** `src/data/homepage/process.ts`

| Field           | Type                                                                             | Required | Repeatable               |
| --------------- | -------------------------------------------------------------------------------- | -------- | ------------------------ |
| Section heading | Text                                                                             | Required | Single                   |
| Steps           | Group: title (text) + description (textarea) — order is the array/repeater order | Required | Repeatable (5 currently) |

## Featured Content — no new CMS work

**Component:** `src/components/sections/FeaturedContent.astro`

Pulls the 3 most recent posts directly from the existing `content.getPosts()` (Phase 3, real
WordPress `blog` data). No new fields, no homepage-specific configuration — if this should instead
be editorially curated (specific posts pinned to the homepage) rather than "latest 3", that's a
**relational field on a future Homepage settings page** (Relationship → `blog`), not a Phase 4A gap.

## FAQ Preview — no new CMS work

**Component:** `src/components/sections/FAQPreview.astro`

Pulls the first 4 FAQs from `content.getFAQs()` (Phase 3, real WordPress `faq` data — currently
only 1 test record, so this section is sparse until real FAQ content exists). Same relational-field
consideration as Featured Content applies if curation is wanted later.

## CTA Section (final homepage CTA)

**Component:** `src/components/sections/CTASection.astro`

| Field       | Type     | Required | Repeatable |
| ----------- | -------- | -------- | ---------- |
| Heading     | Text     | Required | Single     |
| Description | Textarea | Optional | Single     |
| CTA         | CTA      | Required | Single     |

---

## The CTA model (reused everywhere)

```ts
{
  label: string,        // button text
  url: string,           // internal path or external URL
  target: '_self' | '_blank',  // optional, defaults to '_self'
  style: 'primary' | 'secondary' | 'ghost',
}
```

Every CTA across every section above uses this same shape (`src/types/marketing.ts`). In WordPress
terms: a reusable **ACF field group / "Link" field type** (WordPress core link fields already
return `{url, title, target}` — `style` would be the one addition needed, as a select field).

## Known gap: `/contact/` is a placeholder

Every primary CTA currently points to `/contact/`, which is a minimal static page (no form, no real
contact details) built in this phase purely so CTAs have a real, non-broken destination. Building
an actual contact workflow (form, routing, real contact details) is out of scope for Phase 4A —
flagging it here as a concrete next step, separate from the WordPress/ACF work above.

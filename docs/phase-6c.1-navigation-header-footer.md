# Phase 6C.1 — Dynamic WordPress Navigation + Header/Footer Final Design

Connects the Header and Footer to WordPress's real navigation content and
gives both their final production-quality design. This is a global,
site-wide phase — every page uses `BaseLayout`, so every page is affected.

## 1. Navigation API

Collection: `GET /wp-json/wp/v2/navigation` → 200, exactly **one** entry.

Single item: `GET /wp-json/wp/v2/navigation/4` (or `?slug=navigation`) → 200.

**Important, verified before writing any code**: the brief's assumed slug
`main_menu` does not work — `?slug=main_menu` returns `[]`. `main_menu` is
the entity's **title** (`title.rendered`), not its slug (`slug: "navigation"`,
WordPress-generated from the post). The adapter queries the collection and
matches on `title.rendered === 'main_menu'` so it keeps working even if the
slug regenerates (e.g. after a resave in wp-admin).

Response shape: `content.rendered` is plain HTML (a fully-resolved
`<ul>`/`<li>`/`<a>` tree), not Gutenberg block comments — confirmed via
`context=edit` returning 401 (unauthenticated), and via direct inspection.
This is a real, structural finding, not an assumption: the block is
`core/page-list` (`class="wp-block-page-list"`), which auto-lists the
`page` post-type hierarchy — it is **not** a manually curated
`core/navigation` menu with custom `core/navigation-link` items. Confirmed by
comparing rendered labels against each linked page's own `title.rendered`
via the Pages API — they match exactly (e.g. page 4098's title is literally
`"Fuer-unternehmen"`, matching the nav's label character-for-character).

## 2. WordPress Menus Found

| Navigation | ID  | Slug         | Title       | Items                            | Status                                 |
| ---------- | --- | ------------ | ----------- | -------------------------------- | -------------------------------------- |
| Main Menu  | 4   | `navigation` | `main_menu` | 7 top-level (6 usable, 1 broken) | PASS, with one filtered item — see §13 |

No second navigation entity exists. **No Footer-specific menu** — confirmed
by inspecting the full collection response, not assumed. Per the brief, the
Footer therefore reuses the same main navigation's hierarchy (§9) rather than
a dedicated Footer menu.

## 3. Navigation Parsing

`src/lib/wordpress/navigation.ts` parses `content.rendered` with
`node-html-parser` — a small, purpose-built HTML parser added as a real
dependency (not previously in the project) rather than hand-rolled regex/
bracket-matching. Justification: this is genuine nested-HTML parsing
(arbitrary submenu depth, HTML entity decoding for labels like
`Team &amp; Locations`), and getting it subtly wrong would corrupt live site
navigation — a correctness-critical, low-risk (server/build-time only, never
shipped to the client bundle) place to prefer a maintained library over
fragile hand-written matching.

Parse flow: find the top-level `<ul class="wp-block-page-list">`, walk each
`:scope > li`, read its first `:scope > a` for `label`/`href`, look for a
nested `:scope > ul.wp-block-navigation__submenu-container` and recurse into
it for `children`. Recursion supports arbitrary nesting depth even though the
live data currently only goes one level deep.

## 4. URL Normalization

WordPress's Page List block renders **absolute** URLs
(`https://hotpink-hawk-979717.hostingersite.com/fuer-unternehmen/`) — unlike
ACF Link fields elsewhere in this project, which already come back relative
(verified: no absolute URLs anywhere in a sampled page's ACF payload). This
block type needed its own normalization:

- `https://hotpink-hawk-...com/path/` → `/path/` (WordPress origin stripped)
- Already-relative `/path` → `/path/` (trailing slash enforced, matching the
  project's canonical URL convention)
- Anything else (a different domain) → left untouched, `isExternal: true`

No external links exist in the current WordPress navigation content (all 18
items are internal) — `isExternal` handling is implemented and exercised by
the normalization logic/type system, but has no live example to point to
today.

## 5. Navigation Architecture

```
WordPress (wp_navigation, id 4)
  → GET /wp-json/wp/v2/navigation (wpGetCollection, src/lib/wordpress/client.ts)
  → raw HTML in content.rendered   (WPNavigation, src/types/wordpress.ts)
  → parseNavigationHtml()          (src/lib/wordpress/navigation.ts)
  → NavigationItem[]               (src/types/navigation.ts)
  → BaseLayout (fetched once via getMainNavigation(), memoized)
  → Header / Footer (props only — no fetch, no HTML parsing, no WordPress knowledge)
```

Header and Footer never see `content.rendered`, never call `wpGet*`, and
never know the WordPress origin — they consume `NavigationItem[]` exactly
like any other typed prop.

**Proof WordPress remains the source of truth**: nothing about labels,
order, or hierarchy is encoded in Astro. If the wp-admin content changes
(new item, reordered item, relabeled item, a child moved to a different
parent), the next build reflects it with zero Header/Footer/adapter code
changes — the adapter only interprets structure (nesting, URL shape), never
business content.

## 6. Hardcoded Navigation Removed

`src/config/navigation.ts` previously exported `primaryNav` (3 hardcoded
links: Home/Blog/FAQ) and `footerColumns` (2 hardcoded groups) — both
deleted, along with their now-unused `NavLink`/`FooterColumn` types in
`src/types/marketing.ts`. `headerCta` is retained (see §8) — it's a single
CTA button, not menu data, and nothing in the WordPress navigation content
represents a "header CTA" concept.

No fallback data was kept for `primaryNav`/`footerColumns` — see §15 for why.

## 7. Header Design

**Desktop** (`≥1024px` / Tailwind `lg`): Logo — Primary nav — CTA button, one
row, `max-w-7xl` container matching every other section's width. Each
top-level item without children is a plain link; items with children get an
adjacent small chevron toggle button (see §9 for why not a full-item toggle).

**Active state** (§17 of the brief): a top-level item is active if the
current path equals or starts with its own href, **or** if any of its
children are active (`isItemActive()`, recursive) — verified live:
`/fuer-unternehmen/leistungen/` correctly keeps "Fuer-unternehmen" active
(green text + orange underline), `/branchen/handwerk/` correctly keeps
"Industries — Overview" active.

**Dropdown**: white surface, `border-slate-200`, `shadow-elevated`, rounded
corners, generous padding — opens on hover (`group-hover`) or focus-within
(keyboard tabbing into the item) via CSS, and additionally supports an
explicit click/Enter on the toggle button (JS), which also keeps
`aria-expanded` accurate for both interaction paths.

**Sticky behavior**: preserved from the existing `position: sticky; top: 0`
implementation (already restrained — background blur, border-bottom, no
scroll-triggered JS/animation) — unchanged this phase.

**CTA**: `headerCta` now points at `/kontakt/` (the real, finished Batch 3
contact page) instead of `/contact/` — a Phase 4 placeholder whose own body
copy admits "This page is a placeholder while the contact workflow... is
being finalized." This was a genuine pre-existing bug (the header was
linking to a stub instead of the real page that had already been built in a
later phase) with a purely Astro-side fix — no WordPress dependency.

## 8. Mobile Navigation

**Breakpoint**: the desktop nav and CTA are `hidden lg:block` (not
`md:block`) — see §15 for why this changed from the pre-existing header.

**Drawer**: full-width panel below the header, opens on hamburger toggle,
closes on Escape (refocuses the toggle button) or on activating any nav
link. Scrollable (`max-h-[calc(100vh-4.5rem)] overflow-y-auto`) so the full
6-item-plus-children menu fits on short viewports without clipping.

**Submenus**: each parent item with children renders as two independent
controls — the label itself (`<a>`, navigates to the parent's real page) and
a separate chevron `<button aria-expanded aria-controls>` that expands/
collapses its children inline (accordion), per the brief's explicit "Parent
Page Link + Expand/Collapse Toggle" pattern (§23). Tested: click opens,
`aria-expanded` flips, children become visible and keyboard/tap-reachable.

**Accessibility**: toggle button has an `sr-only` accessible label ("Menü
öffnen"), `aria-expanded`/`aria-controls` kept in sync with visible state,
Escape closes the drawer without trapping focus elsewhere, background
content isn't scroll-locked (kept simple per the brief's "do not create
excessive custom focus-trapping logic unless necessary").

## 9. Top-Level Items With Real Children (§20 of the brief)

Both "Fuer-unternehmen" and "Industries — Overview" (and "About Us") are
real, navigable pages that also have children. Handled by never turning the
parent label into a button — the label stays a real `<a href>` to the
parent's own page; a separate, adjacent toggle (chevron button) is the only
thing that opens/closes the submenu. This satisfies §20's explicit
requirement to preserve both destinations without making either ambiguous,
on both desktop and mobile.

## 10. Footer Design

**Data source**: no Footer-specific WordPress menu exists (§2) — reuses the
same main navigation's hierarchy, per the brief's explicit fallback
instruction for this exact case (§29).

**Grouping**: each top-level item **with real children** becomes its own
column, headed by that item's own real WordPress label (About Us,
Fuer-unternehmen, Industries — Overview — 3 columns today, entirely
data-driven: a currently-childless item would automatically get its own
column the moment WordPress gives it children, with zero code change).
Top-level items **without** children (Contact, Home, Why IndiaWorks) share
one additional column headed by a minimal structural label, "Mehr" — this
label is UI chrome (like the pre-existing "Company"/"Resources" headings it
replaces), not sourced from or claiming to be WordPress business content, so
it doesn't conflict with the "don't fabricate content" rule (that rule
covers legal links, addresses, social profiles, testimonials, statistics,
CTA copy — not a one-word grouping label for an otherwise fully dynamic
list). This avoids the "five tiny columns" problem (§32) that literally 6
one-per-item columns would have produced.

**Desktop**: `grid-cols-[1.4fr_repeat(4,1fr)]` — brand column (logo,
description, social links if any — currently none, `siteConfig.social` is
still empty, so nothing fabricated) + 4 nav columns.

**Mobile**: single-column stack (`grid-cols-1` below `sm`), full-width
sections, no cramped multi-column squeeze — verified via screenshot.

## 11. Contact / Legal (§34 of the brief)

WordPress's navigation contains no Impressum/Datenschutz/legal links, and no
such Astro routes exist. Per the brief's explicit instruction, none were
fabricated. **Flagging as a real, separate gap**: a German B2B site
generally needs Impressum + Datenschutzerklärung pages for legal compliance
— this is genuinely missing today, not merely undesigned, and needs both a
WordPress content decision and an Astro route in a future phase. Not created
here — out of this phase's scope (no new routes, no WordPress changes).

## 12. Performance

- No new frontend framework, no animation/menu library, no icon package
  beyond the existing `Icon.astro` (`chevron-down`, reused, already used by
  Breadcrumbs).
- One dependency added: `node-html-parser` (server/build-time only, see §3
  for justification — never reaches the client bundle).
- Navigation caching: `getMainNavigation()` memoizes a single `Promise` at
  module scope (identical pattern to `getCategories()` in
  `src/lib/wordpress/categories.ts`) — exactly one WordPress request for the
  entire build, regardless of how many of the 78 pages call it.
- Mobile drawer/submenu/desktop-dropdown JS is vanilla, minimal, and inline
  in `Header.astro` — no bundler chunk, no hydration directive, present in
  static HTML immediately.

## 13. Accessibility

- Every nav link is a real `<a href>` in the static HTML — no JS-only
  routing, nothing hidden behind client-side rendering (§37).
- Desktop: Tab reaches the submenu toggle button, `aria-expanded` starts
  `false`; Enter opens it (`aria-expanded` → `true`, panel becomes visible);
  Escape closes it and returns `aria-expanded` to `false` — verified live via
  keyboard simulation, not assumed.
- Mobile: toggle has an accessible name, opens/closes the drawer correctly,
  submenu accordions expand/collapse on click with synced `aria-expanded`,
  Escape closes the drawer and refocuses the toggle.
- No misuse of `role="menu"` — semantic `<nav>`, `<ul>`, `<a>`, and plain
  `<button>` toggles throughout, per the brief's explicit guidance (§19).
- Footer: semantic `<footer>`, each nav group wrapped in `<nav
aria-label="...">` using that group's own real label, no empty groups
  (verified — `standalone.length > 0` guard).

## 14. Heading Regression (§42 of the brief)

- Programmatically verified on every regression-tested route: `header h1`
  count = 0, `footer h1` count = 0.
- Pages: Hero heading remains the single H1 (`PageHero`, unchanged this
  phase).
- Blog Post: post title remains the single H1 (unchanged, not touched).
- Footer column headings use plain styled `<p>` elements (as before), not
  `<h2>`/`<h3>` — per §42, heading tags aren't used purely for styling where
  they'd add extra, page-hierarchy-irrelevant headings to every single page.

## 15. Design Decisions Worth Recording

**Navigation content quality** — flagged to and confirmed by the user before
building: WordPress's navigation is currently an auto-generated Page List
block, not a curated menu. Rendering it as-is (per the user's explicit
choice) means the header currently shows English admin-style labels ("About
Us", "Fuer-unternehmen", "Industries — Overview", "Why IndiaWorks") mixed
into an otherwise German site, in WordPress's default Page-List ordering
(Home appears 5th, not first). **This is accurately rendering real
WordPress content, not an Astro bug** — the fix, if wanted, is in WordPress:
either convert the entity to a real curated `core/navigation` menu (with
German labels, custom order, and the ability to include the `blog`/`faq`
custom post types, which a Page List block can structurally never do), or
rename the underlying Pages' titles.

**Breakpoint change (`md` → `lg`)** — the pre-existing header's desktop nav
appeared at `768px` and fit fine with 3 short hardcoded links (Home/Blog/
FAQ). The real WordPress navigation has 6 top-level items with longer labels
plus dropdown toggles and no longer fits at 768px (found via QA: `768px`
overflowed by 83px on every single page after wiring in the real data).
Fixed by moving both the desktop nav/CTA visibility and the mobile
toggle/drawer visibility from `md:` to `lg:` — verified `1024px` has room
to spare, `768px` now correctly shows the mobile drawer instead of a
cramped, overflowing desktop row.

**Navigation fetch failure handling** — `getMainNavigation()` does not
catch-and-fallback; a WordPress fetch failure throws `WordPressAPIError` and
propagates, failing the build. This differs from the established
per-page pattern (`fetchPage()` returns `null` → that one route 404s)
deliberately: navigation is global chrome on every one of the 78 pages, so a
silent fallback would mean shipping a degraded/wrong header+footer
site-wide with no visible signal, which the brief explicitly warns against
("Do not silently fabricate a production menu," §46). Failing the build
loudly is the safer failure mode for something this global.

**One dead link filtered** — see §16 below.

## 16. Internal Link Audit

18 items total in WordPress's navigation content; 17 resolve to a real
Astro route, 1 is filtered (broken):

| Label                            | WP URL                           | Astro URL                        | Internal/External | Exists | Status       |
| -------------------------------- | -------------------------------- | -------------------------------- | ----------------- | ------ | ------------ |
| About Us                         | `/uber-uns/`                     | `/uber-uns/`                     | Internal          | Yes    | PASS         |
| Jobs                             | `/uber-uns/jobs/`                | `/uber-uns/jobs/`                | Internal          | Yes    | PASS         |
| Press                            | `/uber-uns/presse/`              | `/uber-uns/presse/`              | Internal          | Yes    | PASS         |
| Team & Locations                 | `/uber-uns/team-standorte/`      | `/uber-uns/team-standorte/`      | Internal          | Yes    | PASS         |
| Contact                          | `/kontakt/`                      | `/kontakt/`                      | Internal          | Yes    | PASS         |
| **For Companies — Overview**     | `/fuer-unternehmen-2/`           | _(none)_                         | Internal          | **No** | **FILTERED** |
| Fuer-unternehmen                 | `/fuer-unternehmen/`             | `/fuer-unternehmen/`             | Internal          | Yes    | PASS         |
| Apprentices                      | `/fuer-unternehmen/azubis/`      | `/fuer-unternehmen/azubis/`      | Internal          | Yes    | PASS         |
| Process Detail                   | `/fuer-unternehmen/prozess/`     | `/fuer-unternehmen/prozess/`     | Internal          | Yes    | PASS         |
| Services Detail                  | `/fuer-unternehmen/leistungen/`  | `/fuer-unternehmen/leistungen/`  | Internal          | Yes    | PASS         |
| Skilled Workers                  | `/fuer-unternehmen/fachkraefte/` | `/fuer-unternehmen/fachkraefte/` | Internal          | Yes    | PASS         |
| Home                             | `/`                              | `/`                              | Internal          | Yes    | PASS         |
| Industries — Overview            | `/branchen/`                     | `/branchen/`                     | Internal          | Yes    | PASS         |
| Industry — Healthcare            | `/branchen/gesundheitswesen/`    | `/branchen/gesundheitswesen/`    | Internal          | Yes    | PASS         |
| Industry — Hospitality           | `/branchen/gastgewerbe/`         | `/branchen/gastgewerbe/`         | Internal          | Yes    | PASS         |
| Industry — Skilled Trades        | `/branchen/handwerk/`            | `/branchen/handwerk/`            | Internal          | Yes    | PASS         |
| Industry — Transport & Logistics | `/branchen/verkehr-logistik/`    | `/branchen/verkehr-logistik/`    | Internal          | Yes    | PASS         |
| Why IndiaWorks                   | `/warum-indiaworks/`             | `/warum-indiaworks/`             | Internal          | Yes    | PASS         |

**"For Companies — Overview"** points at `/fuer-unternehmen-2/` — WordPress
page ID 4115, `status: publish`, `content.rendered: ""`, `acf: []`: a
published but entirely empty duplicate of the real `/fuer-unternehmen/`
page, with no matching Astro route. Rendering it would be a literal 404 in
the live header. Excluded by `KNOWN_ROUTES` validation in the adapter
(`src/lib/wordpress/navigation.ts`) — not a silent content edit, since it
never determines what's _included_ when valid, only rejects an item with no
possible destination. **Requires manual WordPress correction**: either
delete/unpublish page 4115, or point that navigation item at the real
`/fuer-unternehmen/` page instead.

No Jobs-detail-link exception was relevant here — none of WordPress's
navigation items reference the 4 job listings, so nothing needed to be
excluded for that reason.

## 17. Responsive QA

```
1920: PASS
1440: PASS
1024: PASS
768:  PASS (after the md→lg breakpoint fix — see §15)
390:  PASS
375:  PASS
```

Tested on `/`, `/fuer-unternehmen/`, `/fuer-unternehmen/leistungen/`,
`/fuer-unternehmen/prozess/`, `/warum-indiaworks/`, `/branchen/`,
`/branchen/handwerk/`, `/uber-uns/`, `/uber-uns/jobs/`, `/kontakt/`,
`/blog/`, `/blog/ratgeber-anabin-erklaert/`, `/faq/` — 0 console errors, 0
failed requests, 0 header/footer overflow at any breakpoint on any route.

## 18. Regression

**Homepage**: PASS — Hero image still resolves from WordPress, all sections
intact, Header/Footer visually compatible with the Hero and Final CTA.

**Batch 1** (`/fuer-unternehmen/`, `/fuer-unternehmen/prozess/`,
`/warum-indiaworks/`): PASS — inner-page content unchanged, active state
correctly highlights "Fuer-unternehmen" on both.

**Batch 2** (`/branchen/`, `/branchen/handwerk/`): PASS — inner-page content
unchanged, active state correctly highlights "Industries — Overview".

**Blog/FAQ**: PASS for Header/Footer (0 console errors, 0 overflow from
Header/Footer, correct active-state absence since neither is in the WP nav).
The pre-existing `/blog/ratgeber-anabin-erklaert/` mobile table overflow
(documented in `docs/phase-6c-batch-2-visual-design.md` §19) is unrelated to
Header/Footer — confirmed by isolating the overflow source: it's the
article's own `<table>`, not header/footer markup. Left untouched, exactly
as instructed (§43 of this phase's brief).

## 19. Files Changed

**New:**

- `src/lib/wordpress/navigation.ts`
- `src/types/navigation.ts`

**Modified:**

- `src/types/wordpress.ts` (added `WPNavigation`)
- `src/types/marketing.ts` (removed unused `NavLink`/`FooterColumn`)
- `src/config/navigation.ts` (removed hardcoded `primaryNav`/`footerColumns`; fixed `headerCta.url`)
- `src/layouts/BaseLayout.astro` (fetches navigation once, passes to Header/Footer)
- `src/components/layout/Header.astro` (full rewrite: dynamic data, dropdowns, mobile accordion, `lg` breakpoint)
- `src/components/layout/Footer.astro` (full rewrite: dynamic WordPress-hierarchy grouping)
- `package.json` / `package-lock.json` (added `node-html-parser`)

**No WordPress changes. No new ACF fields. No routes changed. No page content-architecture changes.**

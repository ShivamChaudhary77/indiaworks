# Phase 6D — Company / About / Contact Visual Design

Completes the visual design of the last content-page batch: `/uber-uns/`,
`/uber-uns/team-standorte/`, `/uber-uns/presse/`, `/uber-uns/jobs/`,
`/kontakt/`. Presentation-only — the WordPress → REST → Adapter → Model →
Route → Components architecture is unchanged (with one exception explicitly
allowed by the brief: two adapter-level bugfixes for content that was being
silently dropped or contradicted itself — see §12).

## 1. Design Direction

Reuses every approved system (Homepage, Batch 1, Batch 2, Header/Footer)
without introducing a new visual language, while giving each page's distinct
content shape (people, press, jobs, contact) its own honest treatment rather
than forcing everything into the same generic card grid: Team gets
human-centered person cards, Presse gets editorial rows, Jobs gets a
scannable listing style, Kontakt gets a real two-column info/form layout.

Before any styling, all 5 route files were found still using the pre-Phase-6B
breadcrumb pattern — migrated to `PageHero`'s integrated `breadcrumbs` prop
first, matching every other page on the site.

## 2. Über uns (`/uber-uns/`)

Hero → Press Strip (`IntroSection`, `background="default"`) → Vision
(`IntroSection`, `background="surface"`) → Partnership (`CertificationStrip`,
generalized — see §12) → Final CTA. Background rhythm changed from the
original (`pressStrip` and Hero both defaulting to `surface`, adjacent and
merging) to `surface → white → surface → white(bordered) → dark`, giving each
real section a visible boundary. The Press Strip's 6 logo fields are all
empty in WordPress — rendered as heading + link only, with no fabricated
logos or visible "broken" gaps; the layout accepts real logos later without
restructuring (the same `logoUrl` slot the homepage's identical component
already handles).

## 3. Team & Standorte (`/uber-uns/team-standorte/`)

Hero → Founders (`PersonGrid`) → Team (`PersonGrid`, `background="surface"`)
→ Advisory Board (`PersonGrid`) → Locations (`LocationList`) → Final CTA. All
3 person groups and all 7 locations are fully populated in WordPress (2
founders, 10 team members, 5 advisory board members, 7 cities) — confirmed
live, not assumed from older phase docs.

## 4. Person Design

`PersonGrid.astro`: strong name (`text-lg font-bold`), role in brand green
instead of muted gray (reads as a real title, not secondary metadata), bio
paragraph, LinkedIn as an icon-suffixed link matching the site's established
link language (label + `arrow-right`, not a bare "→" character). No team
member currently has a photo — rather than fabricate an avatar (initials
circle, silhouette, etc.), a person without a photo gets a small accent bar
in place of the image area; a person *with* a real photo (once uploaded)
gets a genuine 80×80 rounded portrait, same conditional already in the
component, just restyled. This was a deliberate choice per the brief's
explicit caution against fabricated avatars "unless that fallback already
exists and is semantically appropriate" — it doesn't already exist here, so
none was invented.

## 5. Location Design

`LocationList.astro` changed from a flat wrapping pill list to a compact
responsive grid (2/3/4 columns) of small bordered rows, each with a
`compass` icon (reused, not a literal map pin — no map integration was
built, per the brief). All 7 locations currently have a city name only, no
street address — the layout doesn't look empty or broken with just a city
name, and gains a second line automatically once an address is added.

## 6. Presse (`/uber-uns/presse/`)

Hero → Featured Item (`IntroSection`, `background="default"`) → Press List
(`PressList`) → Press Contact (`ContactDetails`). 1 featured item + 9 real
press mentions from real outlets (BBC, Zeit, Spiegel, WSJ, FAZ, SWR,
Badische Zeitung, among others) + 1 press contact (name, role, email,
LinkedIn) — all populated, none fabricated.

## 7. Press List Design

`PressList.astro` changed from a 3-column card grid to a single-column list
of editorial rows (date column / headline+excerpt column / link column on
`sm+`, stacking to a simple vertical block on mobile), divided by hairline
borders — reads like an actual "in the media" page rather than a generic
content grid, per the brief's explicit steer away from heavy card styling
for this content shape.

## 8. Jobs (`/uber-uns/jobs/`)

Hero → Company Description (with office location, `pin` icon) → Benefits
(`TitledCardGrid`, `background="surface"`) → Open Positions (`JobList`,
`background="default"`). 4 real open positions currently listed, all
pointing at the 4 known job-detail routes that don't exist yet (see §24).

## 9. Job List Design

`JobList.astro` restyled with a `briefcase` icon badge + title + `arrow-right`
per row — visually distinct from `PressList`'s editorial rows and
`TitledCardGrid`'s benefit cards, so the three content shapes on this one
page don't collapse into "everything is the same box." Data model only
provides `title`+`link` per position (no location/type/summary fields exist
in ACF) — nothing was invented to fill those in.

## 10. Kontakt (`/kontakt/`)

Hero → two-column section: contact info + location (left, stacked) / inquiry
form (right) on `lg+`, stacking to details-then-form on mobile. The
previously-broken Hero (Jobs' Hero was winning a field-name collision,
documented as unresolved in `docs/phase-5c-batch-3.md` §9) was re-verified
live before writing any code: page 4117's `acf` now returns only its own
`hero`/`contact_info`/`location`/`form_intro` groups, with a real, distinct
Hero ("Kontakt" / a genuine German intro paragraph) — the collision is
resolved in WordPress, exactly as this phase's brief stated, confirmed
rather than assumed.

## 11. Contact Details / Form Shell

**`ContactDetails.astro`**: gained a `bare` prop (skip the own `<Section>`
wrapper) so Kontakt can compose two instances inside a custom grid column
without either duplicating Section chrome or forking the component — used
only on Kontakt; Presse's existing full-width usage is unaffected (`bare`
defaults `false`). Also gained icon rows (`mail`/`phone`/`pin`/`clock`,
matched against each row's real WordPress `label` string, degrading to no
icon for unrecognized labels like "Name"/"Rolle"/"LinkedIn") and a `Card`
surface instead of a bare `<dl>`.

**`ContactFormShell.astro`** (new — see §13): realistic, non-functional
contact form matching `formIntro`'s real title/subtitle. Fields (Name,
E-Mail, Unternehmen, Nachricht) are structural UI conventions, not
fabricated business content. A tiny inline script calls
`preventDefault()` on submit — without it, a plain HTML form with no
`action` reloads the page with field values appended to the URL on submit,
which would look far more "broken" than doing nothing. The existing
disclaimer ("Formularversand befindet sich aktuell in Entwicklung") stays
visible next to the submit button so nothing implies the form is live.

## 12. Content-Completeness Bugfixes (adapter-level, not architecture)

Live data was re-verified for every field per the brief's explicit
instruction not to trust older phase docs — two real bugs were found where
already-authored WordPress content was being silently dropped or
contradicted, not styling issues:

- **Team bios silently missing**: `team` members' description field is
  named `description` in WordPress (confirmed via live API), but
  `personGrid()` only ever read `bio` — every one of the 10 team members'
  real, populated description text (e.g. "Expertin für deutsch-indische
  Zusammenarbeit und Fachkräfte") was rendering as nothing. `founders`/
  `advisory_board` correctly use `bio` (also confirmed live) — only `team`
  differs. Fixed with a new optional `bioPlainKey` parameter on the shared
  `personGrid()` helper (`src/lib/wordpress/pages.ts`), defaulting to `'bio'`
  everywhere except the `team` call site.
- **Contradictory "no openings" message**: `JobList.astro` rendered the open
  positions list and the `noOpeningsText` message independently — with 4
  real positions currently live, the page would also show "Aktuell haben wir
  keine offenen Stellen zu besetzen" directly beneath them. Fixed by making
  the two mutually exclusive (`items.length > 0 ? list : noOpeningsText`),
  which is also what the brief's own §24 asks for ("behaves gracefully...
  0/1/many jobs").

Both are adapter/component logic fixes, not WordPress/ACF/architecture
changes — explicitly in scope as content-completeness regression fixes per
the brief's §47.

## 13. New Components

Only one, matching the brief's own example list (§31):

- `src/components/pages/ContactFormShell.astro` — the structural (Phase 6D
  scope: non-functional) contact form. No existing component represented a
  labeled-field form; `IntroSection`/`ContactDetails` are read-only content
  shapes.

`CertificationStrip.astro` (homepage-only until now) was generalized —not
duplicated — to accept a plain `{ text, logoUrl }` shape instead of the
Homepage-specific type, so Über uns's partnership statement (the same real
"official WE-Fair partner" fact, different ACF field) could reuse it
verbatim instead of the bare centered `<Text>` it had before.

## 14. Heading Audit

Verified against rendered HTML (not assumed) at 1440px for every route.

| Route | H1 Count | H1 Text | Hierarchy | Status |
| --- | --- | --- | --- | --- |
| `/uber-uns/` | 1 | "Menschen verbinden, Potenziale entfalten" | H1 > H2 > H2 > H2 | PASS |
| `/uber-uns/team-standorte/` | 1 | "Menschen hinter IndiaWorks" | H1 > H2 > H2 > H2 > H2 > H2 | PASS |
| `/uber-uns/presse/` | 1 | "IndiaWorks in den Medien" | H1 > H2 > H2 > H3×9 > H2 | PASS |
| `/uber-uns/jobs/` | 1 | "Karriere machen bei IndiaWorks" | H1 > H2 > H3×4 > H2 | PASS |
| `/kontakt/` | 1 | "Kontakt" | H1 > H2 > H2 > H2 | PASS |

`header h1` / `footer h1` counts are 0 on every route (verified
programmatically). **Pages**: Hero heading = the single H1, confirmed on all
5 routes (none hit the title-fallback path — every page's own Hero heading
field is populated). **Blog Posts**: regression-checked
`/blog/ratgeber-anabin-erklaert/` — 1 H1, the post title, unaffected by this
phase (no shared component here is used on Blog Detail).

## 15. Responsive Behavior

Tested at 1920/1440/1024/768/390/375px on all 5 pages — 0 horizontal
overflow. Person grid, press rows, job rows, and the Kontakt 2-column layout
all collapse to clean single-column stacks below `lg`/`sm` as appropriate;
verified via screenshot, not just the automated width check.

## 16. Accessibility

1 H1 per page, logical H2/H3 descent, 0 images missing `alt` (moot for
Person photos today since none are populated — the conditional `alt=
{person.name}` is already correct for when they are), all interactive
elements are real `<a>`/`<button>`/form controls, form fields have
associated `<label for>` elements, focus states inherited from the existing
global `:focus-visible` rule (unchanged), no color-only information (icons
in `ContactDetails` are always paired with the row's text label).

## 17. Performance

No new frontend framework, no new external dependency (only pre-existing
project tooling used). New JS: one tiny inline script in
`ContactFormShell.astro` (`preventDefault` on submit) — necessary, not
decorative, and static/inline, not a bundled chunk.

## 18. SEO/AEO/GEO Regression

Untouched — canonical, title/description, sitemap, robots,
`BreadcrumbList`/Organization schema generation unchanged. No new schema
was introduced for Contact despite the temptation (§44 of the brief
explicitly warned against fabricating Organization/LocalBusiness data from
incomplete fields) — the existing schema architecture remains authoritative
as-is.

## 19. Image Readiness

| Page | Section | Current Image Field | Status | Suggested Ratio | Orientation |
| --- | --- | --- | --- | --- | --- |
| Über uns | Hero | No current ACF image field | N/A | 4:3 | Landscape |
| Über uns | Press Strip logos (6×) | ACF field exists (`logo_1`–`logo_6`), all empty | Pending upload | 3:2 | Landscape (logo lockup) |
| Team & Standorte | Hero | No current ACF image field | N/A | 4:3 | Landscape |
| Team & Standorte | Team member photos (10×) | ACF field exists (`photo`), all empty | Pending upload | 1:1 | Square (headshot) |
| Team & Standorte | Founders / Advisory Board photos | No current ACF image field | N/A | 1:1 | Square, if added later |
| Presse | Hero | No current ACF image field | N/A | 4:3 | Landscape |
| Presse | Press list item media | No current ACF image field | N/A | 16:9 | Landscape (outlet thumbnail) |
| Jobs | Hero | No current ACF image field | N/A | 4:3 | Landscape |
| Jobs | Workplace/culture photo | No current ACF image field | N/A | 4:3 | Landscape |
| Kontakt | Hero | No current ACF image field | N/A | 4:3 | Landscape |
| Kontakt | Office photo | No current ACF image field | N/A | 4:3 | Landscape |

Two real cases distinguished here, verified live rather than assumed: Über
uns's press-strip logos and Team's member photos both have a genuine ACF
image field that's simply empty today (matches Homepage's Hero-image
precedent from Phase 6A.1 — the field exists, `resolveWPImage()` is already
the established pattern for whenever these are populated); everywhere else,
no image field exists in the data model at all, same finding as Batch 1/2.

## 20. Navigation Regression

Header/Footer not modified this phase. Verified on all 5 routes: parent
active state correctly highlights "About Us" on `/uber-uns/*` and "Contact"
on `/kontakt/`, desktop dropdowns and mobile accordion both work identically
to Phase 6C.1, Footer renders the same dynamic WordPress-hierarchy columns
on every page. Current WordPress navigation content quality (English
labels, Page-List ordering, the `/fuer-unternehmen-2/` duplicate) is
unchanged and was not treated as a frontend defect, per the brief.

## 21. Homepage Regression

`/` re-tested — Hero image still resolves, all sections intact, 0 console
errors, 0 overflow, 1 H1. None of the components touched this phase
(`PersonGrid`, `LocationList`, `PressList`, `JobList`, `ContactDetails`,
`CertificationStrip`'s generalized prop type, `Icon`'s 4 new icons) are used
on the homepage except `CertificationStrip` and `Icon` — `CertificationStrip`
still receives the exact same `{ text, logoUrl }` shape it always required
(now just declared as an inline type instead of an imported one), and
`Icon`'s registry only gained new entries, nothing existing changed.

## 22. Batch 1 Regression

`/fuer-unternehmen/`, `/fuer-unternehmen/prozess/`, `/warum-indiaworks/`
re-tested — 0 console errors, 0 overflow, 1 H1 each, no visual change.

## 23. Batch 2 Regression

`/branchen/`, `/branchen/handwerk/`, `/branchen/gesundheitswesen/`
re-tested — feature-card and numbered-card treatments intact, 0 console
errors, 0 overflow, 1 H1 each.

## 24. Known Out-of-Scope Issues

- **WordPress navigation editorial cleanup** — unchanged, pending manual
  WordPress work (Phase 6C.1).
- **`/fuer-unternehmen-2/` duplicate page** — unchanged, still filtered from
  rendered navigation, still needs manual WordPress correction.
- **4 job detail URLs** (`/uber-uns/jobs/head-of-sales/`,
  `/program-manager/`, `/praktikum-internationale-fachkraefte/`,
  `/praktikum-deutsch-als-fremdsprache/`) — still no backing page, links
  preserved and rendered as real, visible links (not hidden or disguised),
  future development work.
- **Impressum/Datenschutz** — still don't exist in WordPress or Astro, not
  fabricated.
- **Blog mobile table overflow** — unchanged, confirmed still present and
  unrelated to any Phase 6D component, reserved for the Blog/FAQ visual
  phase.

## 25. Design Debt

None newly introduced. The only carried-forward item is the Blog table
overflow (§24), already tracked for Phase 6E.

## 26. Files Changed

**New:**
- `src/components/pages/ContactFormShell.astro`

**Modified:**
- `src/lib/wordpress/pages.ts` (`personGrid()` `bioPlainKey` fix)
- `src/components/pages/JobList.astro` (no-openings logic fix + visual redesign + `background` prop)
- `src/components/pages/PersonGrid.astro` (visual redesign)
- `src/components/pages/LocationList.astro` (visual redesign)
- `src/components/pages/PressList.astro` (visual redesign)
- `src/components/pages/ContactDetails.astro` (visual redesign + `bare` prop + icons)
- `src/components/sections/CertificationStrip.astro` (generalized prop type)
- `src/components/ui/Icon.astro` (added `mail`/`phone`/`pin`/`clock`)
- `src/pages/uber-uns/index.astro`
- `src/pages/uber-uns/team-standorte.astro`
- `src/pages/uber-uns/presse.astro`
- `src/pages/uber-uns/jobs.astro`
- `src/pages/kontakt.astro`

**No WordPress changes. No new ACF fields. No routes changed. No SEO
architecture changes. No Header/Footer changes.**

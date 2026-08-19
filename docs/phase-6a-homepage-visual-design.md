# Phase 6A — Homepage Visual Design & Design System

Transforms the homepage from structural/wireframe quality into a polished, production-quality
design, and establishes the design system the rest of the site will inherit from. WordPress
content architecture, REST API integration, Astro adapters, routes, and URL structure are all
unchanged — this phase is styling only. No WordPress content was modified; no content was
fabricated.

## 1. Design Direction

The palette shifts from the Phase 2 navy/amber placeholder (explicitly provisional — "no brand
guidelines exist yet") to IndiaWorks' real brand identity, measured directly from the live site
during the Phase 4 audit (`docs/existing-site-audit.md` §5–7): a deep green primary (used for
headings and dark section/footer backgrounds on the real site) with a warm orange accent reserved
for the single most important action per section — exactly matching the real site's own CTA
convention. Typography adopts the real site's identified button/link font, "Kumbh Sans" (a rounded
geometric sans), loaded via Google Fonts, paired with a bolder, higher-contrast heading scale that
matches the audit's documented "bold, high-contrast weight jumps... tight letter-spacing on the
largest heading" character. No Elementor markup, spacing, or implementation detail was copied —
only color/typography/tone direction, per the explicit brief.

## 2. Design Tokens

All centralized in `src/styles/global.css`'s `@theme` block — no color values scattered in
components. Token **names** are unchanged from Phase 2 (`brand-50..950`, `accent-100..600`), only
values changed, so every existing component and every inner page re-themes automatically.

**Colors**

| Token                | Value             | Use                                          |
| -------------------- | ----------------- | -------------------------------------------- |
| `brand-700`          | `#046a38`         | Real site's primary heading color            |
| `brand-600`          | `#067a3d`         | Real site's H2/H3 color                      |
| `brand-900`          | `#0a2e1c`         | Dark section/footer backgrounds              |
| `brand-50..300`      | light green tints | Icon chips, subtle backgrounds, borders      |
| `accent-500`         | `#ff671f`         | Real site's primary CTA orange               |
| `accent-600`         | `#b34e12`         | Primary button hover                         |
| `accent-100/200/400` | orange tints      | Highlights, active states                    |
| `surface`            | `#f8f8f7`         | Muted section background (matches real site) |

**Typography** — `font-sans` now leads with `'Kumbh Sans'` (loaded in `BaseLayout.astro` via
Google Fonts, `display=swap`, weights 400–800). Heading scale (`Heading.astro`):
H1 `text-4xl sm:text-5xl lg:text-6xl font-extrabold`, H2 `text-3xl sm:text-4xl font-bold`, H3
`text-xl sm:text-2xl font-bold`, H4 `text-lg font-semibold` — all `tracking-tight`.

**Radius** — Card/Button moved from `rounded-md`/`rounded-lg` to `rounded-xl`/`rounded-lg`
respectively, matching the real site's documented "~8px radius" character.

**Shadows** — three new tokens: `--shadow-card` (very subtle resting shadow), `--shadow-card-hover`
(slightly stronger, for hover lift), `--shadow-elevated` (used once, on the Hero image frame) — all
deliberately restrained per the brief's "avoid excessive shadows" instruction.

**Transitions** — `transition-all duration-150/200` on interactive elements; `active:scale-[0.98]`
on buttons for tactile press feedback. A global `prefers-reduced-motion` block added to
`global.css` disables all transitions/animations for users who request it.

## 3. Component Changes

Reusable components modified (all shared — changes flow through to every inner page too, which is
expected and consistent with the brief's "new design system must remain compatible with existing
inner-page structure"):

- **`Button.astro`** — `primary` variant now uses the accent orange (previously dark brand),
  matching the real site's "primary CTA is always orange" convention; `rounded-lg`; added
  `shadow-card`/hover-lift/press-scale.
- **`Card.astro`** — `rounded-xl`, added resting `shadow-card`; `hoverable` now adds a hover shadow
  lift (`-translate-y-0.5` + `shadow-card-hover`) instead of only a border-color change.
- **`Heading.astro`** — bolder, larger scale (see §2).
- **`Logo.astro`** — added an `inverted` variant (white logo mark) for use on the now-dark Footer,
  replacing a fragile class-override attempt.
- **`Header.astro`** — added an active-page underline indicator (accent orange), refined spacing
  and font weight; mobile nav active state now gets a filled background instead of no distinction.
- **`Footer.astro`** — now a dark brand-green surface (previously light `surface`), matching the
  real site's dark footer.

## 4. Homepage Sections

- **Hero** — added a soft decorative brand-tint blur behind the eyebrow copy and a
  gradient-bordered, shadow-elevated frame around the image slot (works with the existing
  placeholder image today, ready for a real photo later with no structural change needed).
  Eyebrow now has a small accent dot marker.
- **Trust Bar** — now framed with top/bottom hairline borders as a distinct "credibility strip,"
  bolder label weight.
- **Services** — `ServiceCard` icon moved to a filled circle, bolder title, CTA link now
  accent-colored on hover; grid gains a touch more breathing room at `lg`.
- **Audience** — the two audience items are now visually differentiated (a dark brand-green card
  for the first, a light accent-bordered card for the second) to immediately read as "two sides,"
  per the brief's explicit request — content/model unchanged, only presentation.
- **Process** — added a dashed connecting line behind the step markers on desktop (`lg:` and up),
  numbered circles gained a white ring for separation from the line.
- **Featured Content** — "View all articles" link and `BlogCard` title now use the refined
  accent-hover/bold treatment; still 100% dynamic WordPress blog content, nothing hardcoded.
- **FAQ Preview** — accordion chevron now sits in a circular badge that fills accent-orange when
  expanded (small, purposeful interaction, not decorative); "View all FAQs" link restyled to match.
- **Final CTA** — added a subtle decorative blur, subheading now accent-colored, and the button
  switched from a white "inverted" style to the brand's actual primary (orange) for CTA-color
  consistency with the rest of the page.

## 5. Responsive Behavior

Verified at all 6 required breakpoints (1920/1440/1024/768/390/375) — no horizontal overflow at
any size. The Hero's decorative blur and gradient frame are purely `absolute`/`-z-10` positioned
and don't affect document flow, so they scale cleanly down to mobile. The Process section's
connecting line is `hidden` below `lg` (desktop-only decoration; mobile keeps the existing clean
vertical stack, per the brief's explicit guidance for that breakpoint range).

## 6. Accessibility

- Verified keyboard focus order and visibility (Tab through Header nav → visible `outline-2
outline-brand-600` ring on the focused link, unchanged mechanism, confirmed live).
- FAQ accordion's `aria-expanded`/`aria-controls` behavior unchanged and re-verified working
  (confirmed via automated click test: `aria-expanded` correctly flips to `"true"`).
- `prefers-reduced-motion` support added globally (new this phase — see §2).
- No heading hierarchy changes — still exactly one H1 per page, unchanged section order.
- Color contrast re-checked for the new palette's most load-bearing pairs: white text on
  `brand-900` (footer, dark CTA/Audience cards) and white text on `accent-500` (primary buttons)
  both pass comfortably at normal text size.

## 7. Performance

No JavaScript was added. The one new network dependency is the Kumbh Sans Google Fonts stylesheet,
loaded with `rel="preconnect"` on both font origins and `display=swap` so text never becomes
invisible while the font loads (falls back to the existing system-font stack instantly). Hero image
keeps `loading="eager"`/`fetchpriority="high"` (above the fold); all other images keep their
existing `loading="lazy"` default. No layout-shift risk introduced — all decorative elements are
absolutely positioned and don't participate in layout.

## 8. WordPress Content

Confirmed unchanged data flow: `WordPress Page 3779 → REST → getHomepage() → Homepage model →
Astro components`. No component was changed to accept different data shapes — every section still
receives exactly the same typed props as before. Verified live: real Hero heading, real 6 services,
real process steps, real blog posts, real FAQ entry all still render from WordPress, nothing
hardcoded.

## 9. Image Status

**Production images are still pending WordPress upload.** The Hero currently renders the existing
local placeholder fallback (`/mock/hero-indiaworks.svg`) inside the new gradient-bordered frame —
this is not treated as a blocker; the frame is designed so a real photo can be dropped into the
same `HeroContent.image` field later with zero structural changes. Trust Bar and other sections
have no image fields to begin with (icon-based, unchanged).

## 10. Design Debt

- The Hero's decorative background blur and gradient frame are intentionally simple; once a real
  hero photo is uploaded, the frame treatment may want a second look (e.g. whether the gradient
  border still reads well behind a photo vs. the current illustrated placeholder).
- No custom illustration/photography treatment exists yet anywhere on the site (matches Image
  Status above).
- Micro-interactions are intentionally minimal (button press-scale, card hover-lift, FAQ icon
  fill) — richer interaction design (e.g. scroll-reveal, staggered card entrances) was explicitly
  out of scope this phase ("avoid excessive parallax... unnecessary JavaScript").
- The homepage's FAQ Preview currently shows a single real WordPress FAQ entry titled "Test Faq -1"
  — this is genuine, existing WordPress content (documented since Phase 1 as the FAQ post type's
  only record at the time), not a design defect; content population is outside this phase's scope.

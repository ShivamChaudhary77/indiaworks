# Homepage Structure Audit (Phase 6A.1)

Compares the existing live website's homepage (`docs/existing-site-audit.md`, Phase 4) against the
current Astro implementation and the live WordPress Homepage ACF response (Page ID 3779), to find
sections that exist in both the real site's content model and WordPress's ACF data, but were never
wired up to an Astro component.

## 1. Existing Website Homepage Structure

From `docs/existing-site-audit.md` §1 (already documented, re-confirmed relevant here, not
re-scraped): Header+contact bar → Hero → Certification strip → Stats → Services → Partner spotlight
→ "More than headhunting" (why-us) → Tailored-solution banner (`[NEEDS REVIEW]`, no ACF equivalent
exists — not actionable) → Industries → FAQ → Footer → (popup, out of scope).

## 2. Current Astro Homepage Structure (before this phase)

| Section             | Exists? | Dynamic?                                | WordPress source               | Component               |
| ------------------- | ------- | --------------------------------------- | ------------------------------ | ----------------------- |
| Hero                | YES     | YES                                     | `hero`                         | `Hero.astro`            |
| Trust Bar           | YES     | YES                                     | `trust_bar`                    | `TrustBar.astro`        |
| Services            | YES     | YES                                     | `services`                     | `ServiceGrid.astro`     |
| Audience            | YES     | YES                                     | `audience`                     | `AudienceSection.astro` |
| Process             | YES     | YES                                     | `process`                      | `ProcessSteps.astro`    |
| Featured Content    | YES     | YES (heading only; posts from Blog CPT) | `featured_content`             | `FeaturedContent.astro` |
| FAQ Preview         | YES     | YES (FAQ CPT)                           | n/a (no ACF field)             | `FAQPreview.astro`      |
| Final CTA           | YES     | YES                                     | `final_cta`                    | `CTASection.astro`      |
| Certification Strip | **NO**  | —                                       | `certification_strip` (unused) | none                    |
| Stats               | **NO**  | —                                       | `stats` (unused)               | none                    |
| Partner Spotlight   | **NO**  | —                                       | `partner_spotlight` (unused)   | none                    |
| Why Us              | **NO**  | —                                       | `why_us` (unused)              | none                    |
| Testimonial         | **NO**  | —                                       | `testimonial` (unused)         | none                    |
| Press Mentions      | **NO**  | —                                       | `press_mentions` (unused)      | none                    |

This gap was **intentional and documented at the time** — `src/types/homepage.ts`'s own header
comment states: "only the 8 sections with an existing Astro component are modeled here... The
Homepage ACF group has additional sections with real content but no matching component yet." Phase
4C explicitly deferred building them ("out of scope, a concrete next step"). This phase completes
that deferred work.

## 3. Missing Sections

Certification Strip, Stats, Partner Spotlight, Why Us, Testimonial, Press Mentions — all 6 confirmed
live in WordPress with real content (verified `GET /wp-json/wp/v2/pages/3779` fresh this phase, not
assumed):

- **Certification Strip** — `{text, logo}`: "Offizieller Partner der WE-Fair Fachkräfteallianz –
  Deutschlands Allianz für faire Fachkräftegewinnung." + a logo (attachment ID 590).
- **Stats** — 2 items: "650+ / Fachkräfte & Azubis erfolgreich vermittelt." and "93% /
  Erfolgsquote nach der Probezeit".
- **Partner Spotlight** — eyebrow "Strategische Partnerschaft", heading "Unser Partner in Indien",
  a description paragraph about Magic Billion, 3 checklist items, an empty CTA, empty image.
- **Why Us** — eyebrow, heading "IndiaWorks: Mehr als nur Headhunting", 3 title+description items
  (Geprüfte Fachkräfte / Effiziente Vermittlung / Strategische Partnerschaften), empty CTA.
- **Testimonial** — Sabine Grom, Assistenz der Geschäftsführung, Emil Steidle GmbH — matches the
  real, named testimonial documented since Phase 4.
- **Press Mentions** — heading "IndiaWorks ist bekannt aus" + 5 named outlets (WSJ, SWR, FAZ, Der
  Spiegel, BBC), all with empty logo fields.

## 4. Extra Sections

None. Nothing in the current Astro homepage is a fabricated/extra section beyond what WordPress
and the real site both support.

## 5. Section Order Differences

The ACF field order in the live response (which reflects the field group's authored order from
Phase 4B, itself based on the real-site audit) is: `hero → certification_strip → stats → trust_bar
→ services → partner_spotlight → why_us → audience → process → testimonial → press_mentions →
featured_content → final_cta`. The current Astro page renders only a subset of these, in a
sub-sequence of that same order (`hero → trust_bar → services → audience → process →
featured_content → final_cta` + a non-ACF FAQ Preview before Final CTA). This phase inserts the 6
missing sections at their correct position in that same authored order — no reordering of the
sections that already exist.

## 6. Content Differences

None found — every already-implemented section's content matches what's live in WordPress (already
verified extensively across Phases 4C–5F). No content differences beyond the 6 missing sections
themselves.

## 7. WordPress/ACF Fields Required

**None new.** Every missing section already has real, complete ACF data in WordPress — no field
group changes are needed. Two image sub-fields return bare attachment IDs rather than image arrays
(`hero.image`, `certification_strip.logo`) — see §9; this is a return-format detail, not a missing
field.

## 8. Recommended Astro Component Mapping

| ACF Section           | Shape                                           | Component                                              | New or reused?                                                                                       |
| --------------------- | ----------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `certification_strip` | text + optional logo                            | `CertificationStrip.astro`                             | New — no existing component is a bare statement+logo strip                                           |
| `stats`               | list of `{value, label}`                        | `StatsSection.astro`                                   | New — `StatItem` type already existed (unused) but no component did                                  |
| `partner_spotlight`   | eyebrow+heading+description+checklist+cta+image | `PartnerSpotlight.astro`                               | New — combines a description AND a checklist AND an image, which no existing component does together |
| `why_us`              | eyebrow+heading+items(title+description)+cta    | `TitledCardGrid.astro` (from `src/components/pages/`)  | Reused — matches `TitledCardListContent` exactly; added one small optional `eyebrow` prop            |
| `testimonial`         | single quote+name+role                          | `TestimonialGrid.astro` (from `src/components/pages/`) | Reused as-is, called with a 1-item array                                                             |
| `press_mentions`      | heading + named outlets, no logos               | `PressMentions.astro`                                  | New — a distinct "as featured in" name/logo strip, no existing component matches                     |

Reusing `TitledCardGrid`/`TestimonialGrid` (built for Batch 1–3 inner pages) on the homepage is
intentional — it's exactly the kind of cross-section reuse the Phase 6A report recommended for the
next phase, arriving slightly early because these sections turned out to already exist in the ACF
data.

## 9. Image/Data Problems

**Root cause of the reported Hero image bug**: `hero.image` (and also `certification_strip.logo`)
return a **bare attachment ID** (a plain integer — `4083` for the Hero image, confirmed live), not
the `{url, alt, width, height}` object the adapter's type guard (`typeof image === 'object'`)
expected. This is because the ACF Image field's "Return Format" setting in WordPress is currently
"Image ID" rather than "Image Array" for these two fields. The adapter silently and correctly fell
through to its placeholder-fallback path — not a bug in the fallback logic itself, but the type
guard never recognized the ID as "a real, present image" in the first place.

**Fix applied** (Astro-side, no WordPress change): `src/lib/wordpress/media.ts` gained a
`resolveWPImage()` helper that handles all 3 observed shapes — Image Array, bare Image ID (fetches
`GET /media/{id}` once), and empty — so the real WordPress image is now used whenever one exists,
regardless of the field's Return Format setting. See `docs/phase-6a.1-homepage-completeness.md` §7–8
for the full trace and verification.

**No WordPress change is required** to fix this — the Return Format setting is a valid ACF
configuration, not a misconfiguration, and the Astro-side fix handles it correctly either way. If
the user later changes the Return Format to "Image Array" for consistency with other image fields,
the same resolver already handles that shape too, so nothing would break.

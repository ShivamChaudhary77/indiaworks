# Existing Website Audit — india-works.de

Content and visual audit of the existing website (`https://india-works.de/`), conducted for Phase
4 content/design reference. This is **not an SEO audit** — no SEO/AEO/GEO strategy, metadata, or
schema from the old site was reviewed or is referenced here; the new site's SEO/AEO/GEO
implementation is entirely separate (see `README.md`, `docs/content-model.md`).

Audited via live-rendered screenshots and computed-style extraction (Playwright), not static HTML
scraping, so JS-rendered/Elementor content is captured accurately. Some sections use
scroll-triggered entrance animations that didn't fully render in the headless capture — those are
marked `[NEEDS REVIEW]` rather than guessed at.

Companion documents: `docs/existing-site-navigation.md`, `docs/existing-site-cta-inventory.md`,
`docs/phase-4-content-mapping.md`.

---

## 1. Homepage — Section-by-Section

| #   | Section                      | Purpose                                            | Main Content                                                                                                                                                    | CTA                                                                                 | Visual Elements                                                                                                       | Layout                                                                                |
| --- | ---------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 1   | Header + contact bar         | Utility nav, brand, contact                        | Logo, 6-item nav (2 dropdowns), contact bar (email/phone/address)                                                                                               | KONTAKT (button)                                                                    | Orange utility bar, white nav bar                                                                                     | Full-width, sticky [NEEDS REVIEW on sticky behavior]                                  |
| 2   | Hero                         | Primary value proposition                          | Eyebrow "QUALIFIZIERTES FACHPERSONAL FÜR DEN MITTELSTAND"; H1 "Fachkräftemangel lösen. Mit Menschen, die wirklich wollen."; body copy; 3 checkmark trust badges | "Einstellung indischer Talente" (primary), "Jetzt Anfrage senden" (popup, on image) | Portrait photo with "FAIRE MIGRATION" badge overlay + "India → Deutschland" caption                                   | 2-column desktop (text left, image right); presumably stacks on mobile [NEEDS REVIEW] |
| 3   | Certification strip          | Authority/trust signal                             | "Offizieller Partner der WE-Fair Fachkräfteallianz – Deutschlands Allianz für faire Fachkräftegewinnung."                                                       | None                                                                                | Partner badge/logo                                                                                                    | Centered, single row, white background                                                |
| 4   | Stats                        | Proof/credibility                                  | "650+ Fachkräfte & Azubis erfolgreich vermittelt", "93% Erfolgsquote nach der Probezeit"                                                                        | None                                                                                | Two large-number cards                                                                                                | 2-column card row                                                                     |
| 5   | Services                     | What the company does                              | Eyebrow "UNSERE LEISTUNGEN"; H2 "Internationale Fachkräfte strukturiert gewinnen"; 6 service cards (icon + title + description)                                 | None per-card                                                                       | Emoji-style icons (🌍 ✔ 🛂 etc.)                                                                                      | 3-column grid (2 rows)                                                                |
| 6   | Partner spotlight            | Authority via named partner                        | Eyebrow "STRATEGISCHE PARTNERSCHAFT"; H2 "Unser Partner in Indien"; Magic Billion description; 3 checkmarks                                                     | "MAGIC BILLION BESUCHEN"                                                            | Image placeholder (didn't render)                                                                                     | 2-column, image + text                                                                |
| 7   | "More than headhunting"      | Differentiation / why us                           | H2 "IndiaWorks: Mehr als nur Headhunting"; 3 value props (Geprüfte Fachkräfte, Effiziente Vermittlung, Strategische Partnerschaften)                            | "MEHR ÜBER DIE VORTEILE ERFAHREN"                                                   | Simple icon+text cards                                                                                                | 3-column grid                                                                         |
| 8   | Tailored-solution banner     | Reinforces end-to-end service + summarizes process | H2 "Die richtige Lösung für Ihre Herausforderung"; 3-step mini-process (Analyse & Bedarf → Recruiting & Vorbereitung → Onboarding & Integration)                | "Einstellung indischer Talente"                                                     | `[NEEDS REVIEW]` — section content was visually obscured by an unrendered scroll animation in the captured screenshot | Full-width banner, light-on-color text                                                |
| 9   | Industries                   | Segment by sector                                  | Eyebrow "BRANCHEN"; H2 "Ihre Branche. Unsere Fachkräfte."; 4 industry cards (Gastgewerbe, Gesundheitswesen, Verkehr & Logistik, Handwerk)                       | "Mehr erfahren" ×4, "ALLE BRANCHEN ANSEHEN"                                         | Icon per card                                                                                                         | 4-column grid                                                                         |
| 10  | FAQ                          | Answer common objections                           | H2 "Häufig gestellte Fragen"; 4 real questions (ethical/compliant recruitment, LkSG/WHO, accelerated procedures, EU Blue Card)                                  | None                                                                                | Accordion, green-tinted background                                                                                    | Single column, narrow                                                                 |
| 11  | Footer                       | Utility nav, contact, legal                        | Brand blurb, Quick Links, Rechtliches, Kontakt (full details)                                                                                                   | "E-Mail senden"                                                                     | Dark green background                                                                                                 | 4-column                                                                              |
| —   | Popup (not a scroll section) | Lead capture                                       | Contact form (Name/E-Mail/Nachricht) triggered by multiple CTAs across the site; separately, a "10% Rabatt" promo popup exists in the DOM                       | Senden                                                                              | Modal                                                                                                                 | N/A                                                                                   |

## 2. Content Hierarchy

- **Primary message**: IndiaWorks solves Germany's skilled-worker shortage ("Fachkräftemangel")
  through ethical, transparent recruitment of talent from India.
- **Supporting messages**: fairness/ethics (repeated across nearly every section — "Faire, ethische
  Zuwanderung"), end-to-end service (not just placement), long-term/sustainable outcomes.
- **Main services**: international recruitment, qualification recognition, visa/immigration
  support, language/integration prep, employer support, long-term workforce strategy.
- **Target audience**: primarily **employers** ("Mittelstand" — German SMEs) — the entire site is
  B2B-facing; no distinct candidate-facing content path was found (contrasts with the Astro Phase
  4A assumption of a dual employer/candidate audience split).
- **Industries/use cases**: hospitality (Gastgewerbe), healthcare (Gesundheitswesen), transport &
  logistics (Verkehr & Logistik), skilled trades (Handwerk).
- **Trust/authority content**: WE-Fair Fachkräfteallianz partnership, Magic Billion partnership,
  press mentions (WSJ, SWR, FAZ, Der Spiegel, BBC + one more), a named client testimonial, real
  performance stats (650+ placements, 93% success rate).
- **Process information**: 3-step homepage summary; detailed 6-step process on a dedicated page.
- **FAQs**: 4 real questions, compliance/legal-process focused.
- **Resources**: a blog (`/blogs/`) — same content already migrated into the new WordPress `blog`
  post type (titles match exactly).
- **Conversion points**: one dominant goal — get a consultation/contact — reached via many CTA
  entry points, mostly funneling to a popup contact form rather than distinct pages.

## 3. Page Inventory

| Page                                                             | URL                              | Purpose                                | Main Sections                                                                                                                 | CTA                                     |
| ---------------------------------------------------------------- | -------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Homepage                                                         | `/`                              | Primary value prop + full overview     | See §1 above                                                                                                                  | Einstellung indischer Talente           |
| Warum IndiaWorks                                                 | `/warum-indiaworks/`             | Why choose us                          | Hero, bullet list of reasons, 3-icon banner, "Erfolgsfaktoren" (3 alternating rows), final CTA                                | Unverbindlich anfragen                  |
| Für Unternehmen                                                  | `/fuer-unternehmen/`             | Employer-facing overview               | Hero, bullet list, illustration graphic, green banner `[NEEDS REVIEW — unrendered]`, industries recap, testimonial, final CTA | Unverbindlich anfragen                  |
| ↳ Unsere Leistungen                                              | `/fuer-unternehmen/leistungen/`  | Services detail                        | `[NEEDS REVIEW]` — not screenshotted this pass; likely expands on the homepage's 6-service grid                               | —                                       |
| ↳ Unser Prozess                                                  | `/fuer-unternehmen/prozess/`     | Process detail                         | Hero, 6-step detailed process (each with sub-bullets), green banner, final CTA                                                | Mehr erfahren / Lassen Sie uns sprechen |
| ↳ Fachkräfte                                                     | `/fuer-unternehmen/fachkraefte/` | [NEEDS REVIEW] — not audited this pass | —                                                                                                                             | —                                       |
| ↳ Azubis                                                         | `/fuer-unternehmen/azubis/`      | [NEEDS REVIEW] — not audited this pass | —                                                                                                                             | —                                       |
| Branchen                                                         | `/branchen/`                     | Industries overview                    | Hero, 4 industries (alternating image/text rows), "Warum IndiaWorks" recap banner, final CTA                                  | Mehr über [Branche] ×4                  |
| ↳ Gesundheitswesen / Gastgewerbe / Verkehr & Logistik / Handwerk | `/branchen/{slug}/`              | Per-industry detail                    | [NEEDS REVIEW] — not audited this pass                                                                                        | —                                       |
| Über uns                                                         | `/uber-uns/`                     | Company story/mission                  | Hero, press-logo strip (WSJ/SWR/FAZ/Spiegel/BBC/+1), "Unsere Vision"                                                          | Mehr zum Team, Pressestimmen lesen      |
| ↳ Team & Standorte                                               | `/uber-uns/team-standorte/`      | [NEEDS REVIEW] — not audited this pass | —                                                                                                                             | —                                       |
| ↳ PR                                                             | `/uber-uns/presse/`              | [NEEDS REVIEW] — not audited this pass | —                                                                                                                             | —                                       |
| ↳ Jobs                                                           | `/uber-uns/jobs/`                | [NEEDS REVIEW] — not audited this pass | —                                                                                                                             | —                                       |
| Kontakt                                                          | `/kontakt/`                      | Contact                                | Heading, intro text, contact details, form area `[NEEDS REVIEW — form fields didn't render]`, map/address block               | Jetzt Anfrage senden                    |
| Blogs                                                            | `/blogs/`                        | Article listing                        | Simple grid: image + title + "WEITERLESEN" per card                                                                           | Weiterlesen (per card)                  |
| Nachrichten (category)                                           | `/category/nachrichten/`         | Press/news listing                     | [NEEDS REVIEW] — corresponds to the native WP `post` type found in Phase 1                                                    | —                                       |
| Veröffentlichung (category)                                      | `/category/veroeffentlichung/`   | Publications listing                   | [NEEDS REVIEW] — not audited this pass                                                                                        | —                                       |
| Datenschutzerklärung                                             | `/datenschutzerklaerung/`        | Privacy policy                         | [NEEDS REVIEW] — not audited (legal boilerplate, low content-mapping value)                                                   | —                                       |
| Impressum                                                        | `/impressum/`                    | Legal notice (German requirement)      | [NEEDS REVIEW] — not audited                                                                                                  | —                                       |

## 4. Navigation Structure

See `docs/existing-site-navigation.md` for the full header/footer breakdown.

## 5. Color Theme

| Usage                          | Color                                 | HEX                   | Where Used                                                                                                   |
| ------------------------------ | ------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------ |
| Primary brand (dark)           | rgb(4, 106, 56)                       | `#046A38`             | H1 text color; also reused as a solid section background (dark green banners/footer)                         |
| Primary brand (bright)         | rgb(6, 122, 61)                       | `#067A3D`             | H2/H3 text color; tinted backgrounds at low opacity (`rgba(6,122,61,0.08–0.1)`) for section washes           |
| Accent / CTA                   | rgb(255, 103, 31)                     | `#FF671F`             | Link color, primary button background, eyebrow label text                                                    |
| Accent variant (tint)          | rgb(255, 109, 37) / rgb(255, 122, 47) | `#FF6D25` / `#FF7A2F` | Low-opacity background washes (`rgba(...,0.1–0.14)`) — likely hover states or decorative section backgrounds |
| Background (base)              | rgb(255, 255, 255)                    | `#FFFFFF`             | Default page/section background                                                                              |
| Background (muted)             | rgb(248, 248, 248)                    | `#F8F8F8`             | Alternating section background                                                                               |
| Body text                      | rgb(51, 51, 51)                       | `#333333`             | Default body/header text                                                                                     |
| Paragraph text (content areas) | rgb(31, 58, 45)                       | `#1F3A2D`             | Paragraph text within colored sections — dark green-black, not pure gray                                     |
| Button (light variant)         | rgb(226, 243, 235)                    | `#E2F3EB`             | Light mint background observed on one button variant `[APPROXIMATE — only one instance sampled]`             |

`[APPROXIMATE]` applies to any value derived from a single sampled element rather than
cross-checked across multiple instances — computed-style extraction is exact for the elements it
targeted, but Elementor's per-widget style overrides mean other instances of "the same" visual
color could differ slightly.

## 6. Typography

- **Body font stack** (as computed on generic `<body>`/`<p>`): system font stack
  (`-apple-system, "system-ui", "Segoe UI", Roboto, ...`) — likely a fallback, not the intended
  display font, since headings/buttons resolve differently.
- **Button/link font**: `"Kumbh Sans", sans-serif` — confirmed via computed style on both the
  primary button and link elements. This is very likely the site's actual heading/UI font
  (a rounded, geometric sans-serif), with body text possibly using the same font in practice
  despite the fallback stack showing in generic selectors `[APPROXIMATE — heading-specific
selector not isolated]`.
- **Heading hierarchy** (as sampled):
  - H1: **56px**, weight 800, line-height ~55px, letter-spacing -1.68px (tight)
  - H2: **48px**, weight 800, line-height ~53px
  - H3: **22px**, weight 700, line-height ~26px
  - Body/paragraph (in content sections): **22px**, weight 500, line-height ~35px — notably large
    and generously spaced for body copy
  - Base body (default): 16px, weight 400, line-height 24px
- **Visual character**: bold, high-contrast weight jumps between headings and body (800 vs
  400–500), tight letter-spacing on the largest heading, generous line-height throughout — reads
  as a confident, modern, editorial style rather than a dense corporate one.

## 7. UI Component Style

- **Buttons**: rounded corners (~8px radius), no visible box-shadow, orange fill for primary
  actions, flat/no-gradient. Some smaller "pill" style buttons observed (image-overlay CTAs) with
  fully rounded ends.
- **Cards**: light backgrounds (white or very light gray/mint), no strong borders observed, no
  heavy shadows — flat, minimal card style consistent with the rest of the flat design language.
- **Icons**: mixed — some sections use simple emoji-style icons (🌍 ✔ 🛂), others use custom
  line-icon illustrations in circles (green stroke, white/transparent fill) — **not a fully
  consistent icon system** across the site.
- **Section backgrounds**: alternates between white, light gray, low-opacity green/orange tints,
  and solid dark green full-bleed banners — clear rhythm of alternating light/dark sections.
- **FAQ accordion**: simple expand/collapse, green-tinted section background, `+` indicator
  (inferred from layout, not confirmed via interaction in this audit).
- **Forms**: minimal styling observed — labeled fields (Name, E-Mail, Nachricht), simple button.
- **Testimonials**: single quote block, large quotation mark icon, centered, on dark green
  background, attribution below (name, role, company).
- **Hover behavior**: `[NEEDS REVIEW]` — not tested in a static screenshot audit.

## 8. Images and Visual Content

- **Hero/photography style**: real, professional photography of people (diverse — the homepage
  hero and "Für Unternehmen" hero both feature real portraits/handshake photos), warm and
  approachable rather than corporate-stock-generic.
- **Industry imagery**: a single composite image (chef, healthcare worker, mechanic, driver) used
  on the `/branchen/` hero to represent all four sectors at once.
- **Illustrations**: at least one section (`/fuer-unternehmen/`) uses flat illustrated character
  graphics (candidate profile cards) rather than photography — mixed photography/illustration
  approach.
- **Press logos**: real, recognizable outlet logos (WSJ, SWR, FAZ, Der Spiegel, BBC) presented in
  monochrome/black treatment on the "bekannt aus" strip.
- **Partner/certification badges**: small badge-style graphics (WE-Fair Fachkräfteallianz).
- **Icons**: see §7.
- **Logo**: wordmark "IndiaWorks" with a small circular leaf/globe-style mark in orange, green
  wordmark text.
- Several images across inner pages **did not render** in this headless audit (placeholder gray
  boxes) — likely lazy-loaded or scroll-triggered; marked `[NEEDS REVIEW]` rather than assumed
  absent.

## 9. CTA Structure

See `docs/existing-site-cta-inventory.md` for the full inventory.

## 10. Existing Website → Astro Mapping

See `docs/phase-4-content-mapping.md` for the full section-by-section mapping table.

**Summary:**

- **Astro sections that match existing content**: Hero, Services (ServiceGrid), Process
  (ProcessSteps), Industries-as-Audience (partial — framing differs), FAQ Preview, Footer
  (structure matches, content doesn't yet).
- **Existing sections missing from Astro**: certification/partnership strip, stats/proof section,
  named partner spotlight (Magic Billion), "why us" value-props section, industries-as-primary
  organizing structure, testimonial section, press/media mentions strip, header contact bar.
- **Astro sections with no counterpart on the old site**: Featured Content (blog on homepage),
  employer/candidate dual-audience framing (old site is employer-only).

## 11. Content That Must Be Preserved

- Real business facts: **650+ placements**, **93% post-probation success rate**, partnership with
  **Magic Billion** (India-side partner), partnership with **WE-Fair Fachkräfteallianz**,
  **Goethe-Institut** language partnership (found on `/fuer-unternehmen/`).
- Real contact details: phone `+49 761 87003544`, address `Kaiser-Joseph-Str. 254, 79098 Freiburg`,
  legal entity name **IndiaWorks GmbH**.
- Real testimonial: Sabine Grom, Assistenz der Geschäftsführung, Emil Steidle GmbH.
- Real press mentions: WSJ, SWR, Frankfurter Allgemeine, Der Spiegel, BBC (+1 unconfirmed).
- The real 4 industries served, and the real 6-step recruitment process.
- The core message: ethical, transparent, compliant recruitment — this is the brand's central
  differentiator and appears in nearly every section.

## 12. Open Questions

See `docs/phase-4-content-mapping.md` §"Open questions" for the specific decisions needed before
these get built into Astro components or ACF fields.

Additionally:

- Several inner pages (`Fachkräfte`, `Azubis`, per-industry detail pages, `Team & Standorte`,
  `PR`, `Jobs`, legal pages) were not audited in this pass — flagged as `[NEEDS REVIEW]` in the
  page inventory. Extend the audit to these if/when they become relevant to a specific Astro page.
- Mobile navigation and hover-state behavior were not verified (desktop-only audit).

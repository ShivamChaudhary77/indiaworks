# Existing Website — Navigation Structure

Source: `https://india-works.de/`, live-rendered audit (Playwright), captured 2026-08-13. Documented
exactly as it currently exists — no redesign, no recommendations.

## Header (desktop)

**Top contact bar** (above main nav, orange background, present on every page):
`✉ E-Mail senden` · `📞 +49 761 87003544` · `📍 Kaiser-Joseph-Str. 254, 79098 Freiburg` · LinkedIn icon (right-aligned)

**Main navigation** (logo left, links center, CTA right):

| Label                                   | URL                                            | Type               |
| --------------------------------------- | ---------------------------------------------- | ------------------ |
| Warum IndiaWorks                        | `/warum-indiaworks/`                           | Direct link        |
| Für Unternehmen                         | `/fuer-unternehmen/`                           | Dropdown           |
| ↳ Unsere Leistungen                     | `/fuer-unternehmen/leistungen/`                |                    |
| ↳ Unser Prozess                         | `/fuer-unternehmen/prozess/`                   |                    |
| ↳ Fachkräfte                            | `/fuer-unternehmen/fachkraefte/`               |                    |
| ↳ Azubis                                | `/fuer-unternehmen/azubis/`                    |                    |
| Branchen                                | `/branchen/`                                   | Dropdown           |
| ↳ Gesundheitswesen                      | `/branchen/gesundheitswesen/`                  |                    |
| ↳ Gastgewerbe                           | `/branchen/gastgewerbe/`                       |                    |
| ↳ Verkehr & Logistik                    | `/branchen/verkehr-logistik/`                  |                    |
| ↳ Handwerk                              | `/branchen/handwerk/`                          |                    |
| Über uns                                | `/uber-uns/`                                   | Dropdown           |
| ↳ Team & Standorte                      | `/uber-uns/team-standorte/`                    |                    |
| ↳ PR                                    | `/uber-uns/presse/`                            |                    |
| ↳ Jobs                                  | `/uber-uns/jobs/`                              |                    |
| Medien                                  | `#` (no direct link — parent is dropdown-only) | Dropdown           |
| ↳ Nachrichten                           | `/category/nachrichten/`                       |                    |
| ↳ Veröffentlichung                      | `/category/veroeffentlichung/`                 |                    |
| **KONTAKT** (button, orange, top-right) | `/kontakt/`                                    | Primary header CTA |

Dropdowns are simple single-level (no mega menu / multi-column layout observed).

## Mobile navigation

[NEEDS REVIEW] — not captured in this audit pass (desktop-rendered only). Elementor sites of this
type typically use a hamburger-triggered slide-out or accordion menu; exact behavior not verified.

## Footer

**4-column layout** (dark green background, present on every page):

| Column      | Content                                                                                                                                 |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Brand       | Logo + "IndiaWorks gestaltet den indisch-europäischen Fachkräftekorridor: Faire, ethische Zuwanderung und Integration." + LinkedIn icon |
| Quick Links | Warum IndiaWorks, Für Unternehmen, Branchen, Blogs (`/blogs/`), Team & Standorte, Nachrichten, Veröffentlichung                         |
| Rechtliches | Datenschutzerklärung (`/datenschutzerklaerung/`), Impressum (`/impressum/`)                                                             |
| Kontakt     | E-Mail (mailto link), Telefon `+49 761 87003544`, hours, Adresse                                                                        |

**Footer hours text is inconsistent across pages** — homepage shows "Montag bis Sonntag 9:00 bis
22:00 Uhr (MEZ)"; every inner page checked shows "Montag bis Sonntag, 6:00 Uhr bis 22:00 Uhr
(MEZ)". [NEEDS REVIEW] — flagging the discrepancy rather than picking one, since this is existing
source content, not something to silently reconcile.

**Bottom bar** (orange, below the green footer): `© IndiaWorks GmbH` copyright line.

## Other navigation-adjacent elements observed

- A promotional popup exists in the DOM (triggered by Elementor popup actions) referencing
  "Sichern Sie sich 10% Rabatt" / "Get 10% off. Book a consultation" — not part of the normal page
  flow; likely a discount/lead-gen popup. [NEEDS REVIEW] — trigger condition and full content not
  confirmed.
- Multiple in-page CTAs link to a "Jetzt Anfrage senden" popup contact form (fields: Name, E-Mail,
  Nachricht) rather than navigating to `/kontakt/` directly.

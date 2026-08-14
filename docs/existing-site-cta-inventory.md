# Existing Website — CTA Inventory

Source: `https://india-works.de/`, live-rendered audit. CTA copy documented verbatim — not
translated, not rewritten.

| CTA Text                                                                        | Type                         | Location                                                                                         | Style                                        | Destination                                               |
| ------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------- | --------------------------------------------------------- |
| KONTAKT                                                                         | Primary                      | Header (every page)                                                                              | Orange filled button                         | `/kontakt/`                                               |
| Einstellung indischer Talente                                                   | Primary                      | Homepage hero                                                                                    | Orange filled button                         | [NEEDS REVIEW] — likely popup contact form, not confirmed |
| Jetzt Anfrage senden                                                            | Primary (popup trigger)      | Homepage hero image overlay; repeated across multiple pages (Für Unternehmen, Branchen, Prozess) | Small orange pill button                     | Opens popup contact form (Name/E-Mail/Nachricht fields)   |
| MAGIC BILLION BESUCHEN                                                          | Secondary                    | Homepage "Unser Partner in Indien" section                                                       | Text/outline link style                      | External — Magic Billion's own site (not captured)        |
| MEHR ÜBER DIE VORTEILE ERFAHREN                                                 | Secondary                    | Homepage "Mehr als nur Headhunting" section                                                      | Text/outline link                            | [NEEDS REVIEW]                                            |
| Mehr erfahren                                                                   | Secondary (×4)               | Homepage industries cards (Gastgewerbe, Gesundheitswesen, Verkehr & Logistik, Handwerk)          | Small text link per card                     | Respective `/branchen/{slug}/` page                       |
| ALLE BRANCHEN ANSEHEN                                                           | Secondary                    | Homepage, end of industries section                                                              | Text link                                    | `/branchen/`                                              |
| UNVERBINDLICH ANFRAGEN                                                          | Primary                      | Repeated hero pattern on `/warum-indiaworks/`, `/fuer-unternehmen/`, `/branchen/`                | Orange filled button                         | [NEEDS REVIEW] — likely popup contact form                |
| Jetzt Anfrage senden                                                            | Primary                      | `/warum-indiaworks/` body content                                                                | Orange filled button                         | Popup contact form                                        |
| UNSER PROZESS                                                                   | Secondary                    | `/warum-indiaworks/` body                                                                        | Orange filled button                         | `/fuer-unternehmen/prozess/`                              |
| Durchstarten mit IndiaWorks! (heading) → no distinct button, form-style CTA box | Final CTA block              | Repeated on `/warum-indiaworks/`, `/fuer-unternehmen/`, `/branchen/`                             | Bordered box, no visible button (form embed) | [NEEDS REVIEW]                                            |
| MEHR ÜBER UNSEREN PROZESS ERFAHREN                                              | Secondary                    | `/fuer-unternehmen/`                                                                             | Orange filled button                         | `/fuer-unternehmen/prozess/`                              |
| MEHR ÜBER GASTGEWERBE / GESUNDHEITSWESEN / VERKEHR & LOGISTIK / HANDWERK        | Secondary (×4)               | `/branchen/`, per-industry row                                                                   | Orange filled button                         | Respective industry sub-page                              |
| LASSEN SIE UNS SPRECHEN                                                         | Primary                      | `/fuer-unternehmen/prozess/`, final green banner                                                 | Orange filled button                         | [NEEDS REVIEW]                                            |
| MEHR ERFAHREN (hero)                                                            | Primary                      | `/fuer-unternehmen/prozess/` hero                                                                | Orange filled button                         | [NEEDS REVIEW]                                            |
| Mehr zum Team                                                                   | Secondary                    | `/uber-uns/` "Unsere Vision" section                                                             | Orange filled button                         | `/uber-uns/team-standorte/`                               |
| PRESSESTIMMEN LESEN                                                             | Secondary                    | `/uber-uns/` press-logos section                                                                 | Orange filled button                         | Likely `/uber-uns/presse/`                                |
| WEITERLESEN                                                                     | Secondary (×N, one per card) | `/blogs/` listing cards                                                                          | Text link                                    | Individual blog post                                      |
| Senden                                                                          | Form submit                  | Popup contact form / `/kontakt/`                                                                 | Orange filled button                         | Form submission (destination/handler not verified)        |

## Patterns observed

- **Primary CTA color is consistently orange** (filled button), used for the single most important
  action per section.
- **Secondary CTAs are either orange filled (smaller) or plain text links** — no consistent
  visual distinction between "secondary button" and "tertiary link" was found; treat this as
  something the new design system should standardize rather than replicate exactly.
- **Most primary CTAs funnel to the same popup contact form**, not distinct destination pages —
  the site has effectively one conversion goal (get contacted), reached via many entry points.
- Several CTA destinations are marked `[NEEDS REVIEW]` because they trigger Elementor popups
  (`#elementor-action:...`) rather than navigable URLs, which can't be resolved by static
  crawling/audit — would need manual click-through to confirm.

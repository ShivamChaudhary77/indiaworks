/**
 * ACF's REST field returns `[]` (an empty array) instead of an object whenever
 * a field group's "Show in REST API" setting is off — which is the current
 * state of both the "Blog" and "FAQs" ACF groups (see docs/acf-gap-analysis.md).
 * This normalizes that away so callers can treat "not yet exposed" the same
 * as "no ACF data" rather than special-casing an array type everywhere.
 */
export function getAcf<T>(acf: T | [] | undefined): T | undefined {
  if (!acf || Array.isArray(acf)) return undefined;
  return acf;
}

/** Treats an ACF WYSIWYG/text field's empty string the same as "not set". */
export function nonEmpty(value: string | undefined | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

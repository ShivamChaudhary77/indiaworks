/**
 * Lightweight heading extraction for article body HTML — no HTML-parser
 * dependency, since content is well-formed HTML from a known source (mock
 * data today, WordPress/ACF later). `addHeadingIds` and `extractHeadings`
 * share the same slugify logic so table-of-contents links always resolve.
 */

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function uniqueId(text: string, seen: Map<string, number>): string {
  const base = slugify(text);
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count > 0 ? `${base}-${count}` : base;
}

export function extractHeadings(html: string): TocHeading[] {
  const seen = new Map<string, number>();
  return [...html.matchAll(/<h([23])[^>]*>(.*?)<\/h\1>/gis)].map((match) => {
    const level = Number(match[1]) as 2 | 3;
    const text = match[2].replace(/<[^>]+>/g, '').trim();
    return { id: uniqueId(text, seen), text, level };
  });
}

/** Injects matching `id` attributes into h2/h3 tags so ToC links resolve. */
export function addHeadingIds(html: string): string {
  const seen = new Map<string, number>();
  return html.replace(
    /<h([23])([^>]*)>(.*?)<\/h\1>/gis,
    (full, level: string, attrs: string, inner: string) => {
      if (/\sid=/.test(attrs)) return full;
      const text = inner.replace(/<[^>]+>/g, '').trim();
      const id = uniqueId(text, seen);
      return `<h${level}${attrs} id="${id}">${inner}</h${level}>`;
    },
  );
}

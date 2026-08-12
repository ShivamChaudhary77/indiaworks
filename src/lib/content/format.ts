export function formatDate(iso: string, locale = 'en-GB'): string {
  return new Date(iso).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatReadingTime(minutes: number | null): string | null {
  if (minutes === null) return null;
  return `${minutes} min read`;
}

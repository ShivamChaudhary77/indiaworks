import { parse as parseHtml } from 'node-html-parser';
import { WORDPRESS_URL } from 'astro:env/server';
import { wpGetCollection } from './client';
import { batch1Pages, batch2Pages, batch3Pages, batch4Pages } from '../../config/pages';
import type { WPNavigation } from '../../types/wordpress';
import type {
  NavigationItem,
  FilteredNavigationItem,
  NavigationResult,
} from '../../types/navigation';

/**
 * Every route this Astro project actually implements. Used only to catch
 * WordPress navigation items that point at content with no matching Astro
 * page (e.g. a stray duplicate page) — see normalizeHref()/buildTree() below.
 * Not a hardcoded menu: this never determines labels, order, or which VALID
 * items appear, only whether an internal link is safe to render.
 */
const KNOWN_ROUTES = new Set<string>([
  '/',
  '/blog/',
  '/faq/',
  ...Object.values(batch1Pages).map((p) => p.path),
  ...Object.values(batch2Pages).map((p) => p.path),
  ...Object.values(batch3Pages).map((p) => p.path),
  ...Object.values(batch4Pages).map((p) => p.path),
]);

const WP_ORIGIN = WORDPRESS_URL.replace(/\/$/, '');

/**
 * WordPress internal links (from this Gutenberg block's rendered HTML) are
 * absolute (`https://hotpink-hawk-...com/fuer-unternehmen/`), unlike ACF Link
 * fields elsewhere in this project which already come back relative — this
 * block type serializes URLs differently, so it needs its own normalization.
 */
function normalizeHref(rawHref: string): { href: string; isExternal: boolean } {
  const trimmed = rawHref.trim();
  if (!trimmed) return { href: '#', isExternal: false };

  const isWpOrigin = trimmed === WP_ORIGIN || trimmed.startsWith(`${WP_ORIGIN}/`);
  if (isWpOrigin) {
    let path = trimmed.slice(WP_ORIGIN.length) || '/';
    if (!path.startsWith('/')) path = `/${path}`;
    if (path !== '/' && !path.endsWith('/')) path += '/';
    return { href: path, isExternal: false };
  }

  if (trimmed.startsWith('/')) {
    const path = trimmed !== '/' && !trimmed.endsWith('/') ? `${trimmed}/` : trimmed;
    return { href: path, isExternal: false };
  }

  return { href: trimmed, isExternal: true };
}

function parseSubmenu(
  ul: ReturnType<typeof parseHtml> | null,
  filtered: FilteredNavigationItem[],
): NavigationItem[] {
  if (!ul) return [];
  const items: NavigationItem[] = [];

  for (const li of ul.querySelectorAll(':scope > li')) {
    const link = li.querySelector(':scope > a');
    if (!link) continue;

    const label = link.text.trim();
    const rawHref = link.getAttribute('href') ?? '';
    const { href, isExternal } = normalizeHref(rawHref);

    if (!isExternal && !KNOWN_ROUTES.has(href)) {
      filtered.push({ label, href, reason: 'No matching Astro route for this internal link' });
      continue;
    }
    if (!label || !rawHref) continue;

    const childList = li.querySelector(':scope > ul.wp-block-navigation__submenu-container');
    const children = parseSubmenu(childList, filtered);

    items.push({ id: href, label, href, isExternal, children });
  }

  return items;
}

function parseNavigationHtml(html: string): NavigationResult {
  const root = parseHtml(html);
  const topUl = root.querySelector('ul.wp-block-page-list') ?? root.querySelector('ul');
  const filtered: FilteredNavigationItem[] = [];
  const items = parseSubmenu(topUl, filtered);
  return { items, filtered };
}

let navigationCache: Promise<NavigationResult> | null = null;

/**
 * The site's single WordPress navigation ("main_menu"), normalized into
 * NavigationItem[]. Memoized for the build (same pattern as
 * getCategories()) — Header, Footer, and mobile nav all read this, and it
 * doesn't change mid-build.
 *
 * Failure handling: intentionally does NOT catch-and-fallback. Unlike a
 * single page's content (where fetchPage() returns null and that one route
 * 404s), navigation renders on every page via BaseLayout — a silent fallback
 * here would mean shipping degraded chrome site-wide without any visible
 * signal. wpGetCollection() throwing WordPressAPIError is left to propagate
 * and fail the build loudly, which is the correct failure mode for global,
 * every-page chrome (see docs/phase-6c.1-navigation-header-footer.md §15).
 */
export async function getMainNavigation(): Promise<NavigationResult> {
  navigationCache ??= wpGetCollection<WPNavigation>('/navigation', { per_page: 20 }).then(
    ({ items }) => {
      const nav = items.find((n) => n.title.rendered === 'main_menu') ?? items[0];
      if (!nav) return { items: [], filtered: [] };
      return parseNavigationHtml(nav.content.rendered);
    },
  );
  return navigationCache;
}

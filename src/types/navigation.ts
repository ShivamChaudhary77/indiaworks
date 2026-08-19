/**
 * Frontend navigation model — what Header/Footer actually consume. Built by
 * src/lib/wordpress/navigation.ts from the WordPress `wp_navigation` post
 * type; components never see the raw WordPress response shape (Gutenberg
 * block HTML) or parse it themselves.
 */
export interface NavigationItem {
  /** Stable per-item key (currently the normalized href — unique across a real menu). */
  id: string;
  label: string;
  href: string;
  /** True for links that don't resolve to this Astro site (different domain). */
  isExternal: boolean;
  children: NavigationItem[];
}

/** A navigation item WordPress returned that was excluded (e.g. it has no matching Astro route). */
export interface FilteredNavigationItem {
  label: string;
  href: string;
  reason: string;
}

export interface NavigationResult {
  items: NavigationItem[];
  filtered: FilteredNavigationItem[];
}

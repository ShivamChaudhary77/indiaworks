import { WORDPRESS_API_URL } from 'astro:env/server';

export class WordPressAPIError extends Error {
  constructor(
    message: string,
    public readonly status: number | null,
    public readonly endpoint: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'WordPressAPIError';
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }
}

export interface WPListResult<T> {
  items: T[];
  total: number;
  totalPages: number;
}

type QueryParams = Record<string, string | number | boolean | undefined>;

function buildUrl(path: string, params?: QueryParams): string {
  const url = new URL(`${WORDPRESS_API_URL}${path}`);
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function request(path: string, params?: QueryParams): Promise<Response> {
  const url = buildUrl(path, params);
  let response: Response;
  try {
    response = await fetch(url);
  } catch (cause) {
    throw new WordPressAPIError(`Could not reach the WordPress API at ${url}`, null, path, {
      cause,
    });
  }

  if (!response.ok) {
    throw new WordPressAPIError(
      `WordPress API request to ${path} failed with status ${response.status}`,
      response.status,
      path,
    );
  }

  return response;
}

/** Fetch a single resource, e.g. a post/faq by id, or a filtered single-item list. */
export async function wpGet<T>(path: string, params?: QueryParams): Promise<T> {
  const response = await request(path, params);
  try {
    return (await response.json()) as T;
  } catch {
    throw new WordPressAPIError(
      `WordPress API returned invalid JSON for ${path}`,
      response.status,
      path,
    );
  }
}

/** Fetch a paginated collection, reading WP's X-WP-Total / X-WP-TotalPages headers. */
export async function wpGetCollection<T>(
  path: string,
  params?: QueryParams,
): Promise<WPListResult<T>> {
  const response = await request(path, params);
  let items: T[];
  try {
    items = (await response.json()) as T[];
  } catch {
    throw new WordPressAPIError(
      `WordPress API returned invalid JSON for ${path}`,
      response.status,
      path,
    );
  }

  return {
    items,
    total: Number(response.headers.get('X-WP-Total') ?? items.length),
    totalPages: Number(response.headers.get('X-WP-TotalPages') ?? 1),
  };
}

/** Fetch a single-by-slug resource. WP returns a (possibly empty) array for slug lookups. */
export async function wpGetBySlug<T>(
  path: string,
  slug: string,
  params?: QueryParams,
): Promise<T | null> {
  const items = await wpGet<T[]>(path, { ...params, slug });
  return items[0] ?? null;
}

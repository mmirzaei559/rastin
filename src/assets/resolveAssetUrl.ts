export interface ResolveAssetUrlOptions {
  /** Origin the asset currently points at, for example `http://localhost:5210`. */
  apiOrigin?: string | URL;
  /** Origin to serve the asset from. Defaults to the page origin. */
  baseOrigin?: string | URL;
}

const HAS_SCHEME = /^[a-z][a-z\d+.-]*:/i;

function originOf(value: string | URL | undefined): string | undefined {
  if (!value) return undefined;

  try {
    const url = new URL(value, 'http://localhost');
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}

function pageOrigin(): string | undefined {
  if (typeof window !== 'undefined' && window.location) {
    return window.location.origin;
  }
  return undefined;
}

/**
 * Resolves an asset URL against the page origin.
 *
 * Static files (logos, branding) are often served without CORS headers, so the
 * page can display them but `fetch` (and therefore image capture) cannot read
 * them. Rewriting the URL onto the page origin lets a proxy serve them
 * same-origin.
 *
 * - Relative URLs are resolved against `baseOrigin` (default: page origin).
 * - Absolute URLs that point at `apiOrigin` are rewritten onto `baseOrigin`.
 * - Any other absolute URL is returned unchanged.
 */
export function resolveAssetUrl(
  url: string | null | undefined,
  options: ResolveAssetUrlOptions = {},
): string {
  if (!url) return '';

  const baseOrigin = originOf(options.baseOrigin) ?? pageOrigin();
  const apiOrigin = originOf(options.apiOrigin);

  let parsed: URL;
  try {
    parsed = new URL(url, baseOrigin);
  } catch {
    return url;
  }

  if (apiOrigin && baseOrigin && parsed.origin === apiOrigin && parsed.origin !== baseOrigin) {
    return new URL(`${parsed.pathname}${parsed.search}${parsed.hash}`, baseOrigin).toString();
  }

  if (!HAS_SCHEME.test(url)) {
    return parsed.toString();
  }

  return url;
}

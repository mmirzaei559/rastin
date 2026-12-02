import createCache, { type EmotionCache, type Options as EmotionCacheOptions } from '@emotion/cache';
import { prefixer } from 'stylis';
import rtlPlugin from 'stylis-plugin-rtl';

export interface RtlEmotionCacheOptions {
  /** Emotion cache key. Must contain only lowercase letters and hyphens. Defaults to `mui-rtl`. */
  key?: string;
  /** Prepend the cache's styles to the document head. Defaults to `true`. */
  prepend?: boolean;
  /** Extra stylis plugins appended after the RTL plugin. */
  stylisPlugins?: EmotionCacheOptions['stylisPlugins'];
}

const VALID_CACHE_KEY = /^[a-z-]+$/;

/**
 * Emotion validates cache keys at runtime and only accepts lowercase letters
 * and `-`. A key such as `muiRtl` crashes the app with
 * "Emotion key must only contain lower case alphabetical characters and -".
 */
export function assertValidEmotionCacheKey(key: string): void {
  if (!VALID_CACHE_KEY.test(key)) {
    throw new Error(
      `Invalid Emotion cache key "${key}". Only lowercase letters and "-" are allowed ` +
        '(for example "mui-rtl"). Emotion throws at runtime otherwise.',
    );
  }
}

/**
 * Creates an Emotion cache wired for right-to-left layouts (stylis `rtl` plugin
 * + `prefixer`). Use it with `@emotion/react`'s `CacheProvider` or MUI's
 * `ThemeProvider` when the document direction is RTL.
 *
 * The default key is `mui-rtl` on purpose: it is the exact value Emotion accepts.
 */
export function createRtlEmotionCache(options: RtlEmotionCacheOptions = {}): EmotionCache {
  const { key = 'mui-rtl', prepend = true, stylisPlugins = [] } = options;

  assertValidEmotionCacheKey(key);

  return createCache({
    key,
    prepend,
    stylisPlugins: [prefixer, rtlPlugin, ...(stylisPlugins ?? [])],
  });
}

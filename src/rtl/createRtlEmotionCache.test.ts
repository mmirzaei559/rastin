import { describe, expect, it } from 'vitest';
import { assertValidEmotionCacheKey, createRtlEmotionCache } from './createRtlEmotionCache';

describe('createRtlEmotionCache', () => {
  it('rejects camelCase keys, which crash Emotion at runtime', () => {
    expect(() => assertValidEmotionCacheKey('muiRtl')).toThrow(/lowercase/);
    expect(() => createRtlEmotionCache({ key: 'muiRtl' })).toThrow(/lowercase/);
  });

  it('accepts lowercase hyphenated keys', () => {
    const cache = createRtlEmotionCache({ key: 'app-rtl' });
    expect(cache.key).toBe('app-rtl');
  });

  it('defaults to mui-rtl', () => {
    expect(createRtlEmotionCache().key).toBe('mui-rtl');
  });
});

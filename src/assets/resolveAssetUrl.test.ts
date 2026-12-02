import { describe, expect, it } from 'vitest';
import { resolveAssetUrl } from './resolveAssetUrl';

describe('resolveAssetUrl', () => {
  it('returns an empty string for empty input', () => {
    expect(resolveAssetUrl(null)).toBe('');
    expect(resolveAssetUrl(undefined)).toBe('');
    expect(resolveAssetUrl('')).toBe('');
  });

  it('resolves a relative path against the page origin', () => {
    expect(resolveAssetUrl('/branding/logo.png', { baseOrigin: 'https://app.example.com' })).toBe(
      'https://app.example.com/branding/logo.png',
    );
  });

  it('rewrites an api-origin asset onto the page origin', () => {
    expect(
      resolveAssetUrl('http://localhost:5210/branding/logo.png', {
        apiOrigin: 'http://localhost:5210',
        baseOrigin: 'http://localhost:5173',
      }),
    ).toBe('http://localhost:5173/branding/logo.png');
  });

  it('preserves query and hash while rewriting', () => {
    expect(
      resolveAssetUrl('http://api.test/logo.png?v=2#top', {
        apiOrigin: 'http://api.test',
        baseOrigin: 'https://app.test',
      }),
    ).toBe('https://app.test/logo.png?v=2#top');
  });

  it('leaves an unrelated absolute url unchanged', () => {
    const url = 'https://cdn.example.com/logo.png';
    expect(
      resolveAssetUrl(url, { apiOrigin: 'http://api.test', baseOrigin: 'https://app.test' }),
    ).toBe(url);
  });

  it('leaves an already page-origin absolute url unchanged', () => {
    const url = 'https://app.test/logo.png';
    expect(
      resolveAssetUrl(url, { apiOrigin: 'http://api.test', baseOrigin: 'https://app.test' }),
    ).toBe(url);
  });
});

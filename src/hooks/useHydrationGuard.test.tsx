import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useHydrationGuard } from './useHydrationGuard';

function createStore(initial = false) {
  let hydrated = initial;
  const listeners = new Set<() => void>();

  return {
    persist: {
      hasHydrated: () => hydrated,
      onFinishHydration: (listener: () => void) => {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
    },
    finish() {
      hydrated = true;
      listeners.forEach((listener) => listener());
    },
  };
}

describe('useHydrationGuard', () => {
  it('is false until the store finishes hydrating', () => {
    const store = createStore(false);
    const { result } = renderHook(() => useHydrationGuard(store.persist));

    expect(result.current).toBe(false);

    act(() => store.finish());

    expect(result.current).toBe(true);
  });

  it('is true immediately for an already hydrated store', () => {
    const store = createStore(true);
    const { result } = renderHook(() => useHydrationGuard(store.persist));

    expect(result.current).toBe(true);
  });
});

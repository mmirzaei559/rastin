import { useSyncExternalStore } from 'react';

/**
 * The shape exposed by `persist` middleware stores (for example zustand):
 * a synchronous `hasHydrated()` and an `onFinishHydration(listener)` that
 * returns an unsubscribe function.
 */
export interface PersistHydrationApi {
  hasHydrated: () => boolean;
  onFinishHydration: (listener: () => void) => () => void;
}

/**
 * Returns `true` once a persisted store has rehydrated, and `false` on the
 * server and during the first client render.
 *
 * Persisted state is read asynchronously (for example from IndexedDB), so a
 * guard that reads the user/store synchronously bounces a logged-in visitor to
 * the login screen on every refresh or deep link. Wait for this hook before
 * deciding the session is missing.
 */
export function useHydrationGuard(persist: PersistHydrationApi): boolean {
  return useSyncExternalStore(
    (onStoreChange) => persist.onFinishHydration(onStoreChange),
    () => persist.hasHydrated(),
    () => false,
  );
}

/** Convenience wrapper for a store that exposes a `persist` object. */
export function usePersistHydration(store: { persist: PersistHydrationApi }): boolean {
  return useHydrationGuard(store.persist);
}

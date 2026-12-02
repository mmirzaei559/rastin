# rastin

**RTL-first, CSS-variable-safe React primitives for MUI / Emotion apps.**

`rastin` packages the small, sharp edges that show up when a right-to-left React app
is built on top of MUI and a CSS-variable theme. Each export is a drop-in helper for
one specific failure mode, so you can adopt them one at a time.

- Zero config, tree-shakeable ESM + CJS, TypeScript-first.
- React 18+ peer. MUI is not a hard dependency.
- `html-to-image` is only loaded when you call the capture helper.

## Install

```bash
npm install rastin
```

Optional, only if you use `captureElementToPng`:

```bash
npm install html-to-image
```

## What is inside

| Export | Problem it solves |
| --- | --- |
| `createRtlEmotionCache` | RTL Emotion cache, with a guard against cache keys Emotion rejects |
| `SafeSkeleton` | Skeleton that never runs colour math on `var(--...)` palette values |
| `useElementSize` | Measurement that keeps working when the element mounts later |
| `useHydrationGuard` / `usePersistHydration` | Wait for persisted state before deciding a session is missing |
| `captureElementToPng` | DOM-to-PNG that survives a single un-fetchable image |
| `resolveAssetUrl` | Serve cross-origin static assets from the page origin (CORS) |

## Usage

### RTL with Emotion and MUI

Emotion validates cache keys at runtime and only accepts lowercase letters and `-`.
A key like `muiRtl` throws *"Emotion key must only contain lower case alphabetical
characters and -"*. `createRtlEmotionCache` uses `mui-rtl` by default and validates
any custom key up front.

```tsx
import { CacheProvider } from '@emotion/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { createRtlEmotionCache } from 'rastin';

const cache = createRtlEmotionCache(); // key: "mui-rtl"
const theme = createTheme({ direction: 'rtl' });

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <CacheProvider value={cache}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </CacheProvider>
  );
}
```

### `SafeSkeleton`

MUI components such as `Skeleton` parse palette colours with the CSS-var theme and
crash with *"Unsupported `var(--...)` color"*. `SafeSkeleton` paints from CSS
variables directly, so it is safe with a theme whose palette is `var(--foreground)`.

```tsx
import { SafeSkeleton } from 'rastin';

<SafeSkeleton variant="rounded" width={120} height={8} />
<SafeSkeleton variant="circular" width={40} height={40} animation="wave" />
```

Override the colours from CSS:

```css
:root {
  --skeleton-bg: rgba(15, 23, 42, 0.08);
  --skeleton-highlight: rgba(255, 255, 255, 0.5); /* used by animation="wave" */
}
```

Props mirror the common MUI skeleton API: `variant` (`text` | `rectangular` |
`rounded` | `circular`), `width`, `height`, `animation` (`pulse` | `wave` | `false`).
Any other span attribute (`className`, `style`, `data-*`, ...) is forwarded.

### `useElementSize`

A measuring effect with empty deps sees an empty ref on the first commit and never
runs again when the measured element appears later (for example after a query
resolves). `useElementSize` uses a callback ref, so it re-runs when the node mounts.

```tsx
import { useElementSize } from 'rastin';

function Collapsible({ open, children }: { open: boolean; children: React.ReactNode }) {
  const { ref, width } = useElementSize<HTMLDivElement>();

  return (
    <div ref={ref} style={{ width: open ? '100%' : width ?? 'auto' }}>
      {children}
    </div>
  );
}
```

Returns `{ ref, node, width, height, size }`. Pass `{ box: 'border-box' }` to measure
the border box instead of the content box.

### `useHydrationGuard`

Persisted stores (zustand `persist`, for example) rehydrate asynchronously. A guard
that reads the store synchronously bounces a logged-in visitor to the login screen on
every refresh or deep link. Wait for hydration first.

```tsx
import { usePersistHydration } from 'rastin';
import { useAuthStore } from './auth-store';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const hydrated = usePersistHydration(useAuthStore);

  if (!hydrated) return <Splash />;
  if (!useAuthStore.getState().user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
```

`useHydrationGuard(persist)` accepts any object with `hasHydrated()` and
`onFinishHydration(listener)`, so it is not tied to a specific store library.

### `captureElementToPng`

`html-to-image` fetches every `<img>` before serialising. When a fetch fails it sets
`src = ''`, the clone fires `error`, and the capture rejects with a bare `Event` — the
download button looks dead. `captureElementToPng` passes a 1×1 transparent PNG as
`imagePlaceholder` + `onImageErrorHandler`, so one blocked image degrades to an empty
slot instead of killing the download.

```tsx
import { useRef } from 'react';
import { captureElementToPng } from 'rastin';

function Receipt() {
  const ref = useRef<HTMLDivElement>(null);

  async function download() {
    await captureElementToPng(ref.current, { fileName: 'receipt.png' });
  }

  return (
    <>
      <div ref={ref}>...</div>
      <button onClick={download}>Download</button>
    </>
  );
}
```

The function resolves to the `Blob`; pass `{ download: false }` to skip the automatic
download. `html-to-image` is imported dynamically, so it is only required at call time.

### `resolveAssetUrl`

Static files (logos, branding) are often served without CORS headers. The page can
display them, but `fetch` — and therefore image capture — cannot read them. Rewriting
the URL onto the page origin lets a dev proxy serve them same-origin.

```tsx
import { resolveAssetUrl } from 'rastin';

const src = resolveAssetUrl(logoUrl, {
  apiOrigin: import.meta.env.VITE_API_ORIGIN, // e.g. http://localhost:5210
});
```

- Relative URLs resolve against `baseOrigin` (defaults to the page origin).
- Absolute URLs pointing at `apiOrigin` are rewritten onto `baseOrigin`.
- Any other absolute URL is returned unchanged.

## Gotchas encoded in this package

These are the rules the helpers exist to enforce:

1. **Emotion cache keys** must be lowercase letters and `-`. Never camelCase them.
2. **Never pass `var(--...)` to a component that does colour math** (Skeleton, etc.).
   Use `SafeSkeleton`, or resolve the colour to a concrete value first.
3. **A measuring `useLayoutEffect` must re-run when the measured node can be missing
   at mount.** Depend on the mounting condition or use a callback ref.
4. **Wait for persisted state to hydrate** before deciding a session is missing.
5. **One image that cannot be fetched aborts a whole DOM capture.** Provide a
   placeholder and serve assets from the page origin.
6. **CORS is about reading, not displaying.** A static file without CORS headers
   renders fine but cannot be captured.

## API

```ts
import {
  // rtl
  createRtlEmotionCache,
  assertValidEmotionCacheKey,
  type RtlEmotionCacheOptions,
  // skeleton
  SafeSkeleton,
  type SafeSkeletonProps,
  type SafeSkeletonVariant,
  type SafeSkeletonAnimation,
  // hooks
  useElementSize,
  useHydrationGuard,
  usePersistHydration,
  type ElementSize,
  type UseElementSizeOptions,
  type UseElementSizeResult,
  type PersistHydrationApi,
  // capture
  captureElementToPng,
  type CaptureElementToPngOptions,
  // assets
  resolveAssetUrl,
  type ResolveAssetUrlOptions,
} from 'rastin';
```

## Development

```bash
npm install
npm run typecheck
npm test
npm run build
```

## License

[MIT](./LICENSE)

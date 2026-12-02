const TRANSPARENT_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

export interface CaptureElementToPngOptions {
  /** File name used when `download` is `true`. Defaults to `capture.png`. */
  fileName?: string;
  /** Trigger a browser download. Defaults to `true`. */
  download?: boolean;
  backgroundColor?: string;
  /** Device pixel ratio used for the capture. Defaults to the library's own. */
  pixelRatio?: number;
  cacheBust?: boolean;
  skipFonts?: boolean;
  width?: number;
  height?: number;
  quality?: number;
  /**
   * Inlined in place of an image that cannot be fetched. Defaults to a 1x1
   * transparent PNG so one blocked image cannot abort the whole capture.
   */
  imagePlaceholder?: string;
  filter?: (node: HTMLElement) => boolean;
}

/**
 * Renders a DOM node to a PNG and (by default) downloads it.
 *
 * `html-to-image` fetches every `<img>` before serialising. When a fetch fails
 * it sets `src = ''`, the clone fires `error`, and the capture rejects with a
 * bare `Event` — the download button looks dead. Passing `imagePlaceholder`
 * plus `onImageErrorHandler` degrades a failed image to an empty slot instead.
 *
 * Typical cause: a static asset served from another origin without CORS
 * headers. Resolve it to the page origin with `resolveAssetUrl` first.
 *
 * `html-to-image` is an optional peer dependency, loaded on first use.
 */
export async function captureElementToPng(
  node: HTMLElement | null | undefined,
  options: CaptureElementToPngOptions = {},
): Promise<Blob> {
  if (!node) {
    throw new Error('captureElementToPng: a DOM node is required.');
  }

  let toBlob: typeof import('html-to-image').toBlob;
  try {
    ({ toBlob } = await import('html-to-image'));
  } catch {
    throw new Error(
      'captureElementToPng requires the "html-to-image" package. ' +
        'Install it with `npm install html-to-image`.',
    );
  }

  const {
    fileName = 'capture.png',
    download = true,
    imagePlaceholder = TRANSPARENT_PNG,
    filter,
    ...rest
  } = options;

  const blob = await toBlob(node, {
    ...rest,
    ...(filter ? { filter: (domNode: HTMLElement) => filter(domNode) } : {}),
    imagePlaceholder,
    onImageErrorHandler: () => imagePlaceholder,
  });

  if (!blob) {
    throw new Error('captureElementToPng: the node could not be rendered.');
  }

  if (download) {
    triggerDownload(blob, fileName);
  }

  return blob;
}

function triggerDownload(blob: Blob, fileName: string): void {
  if (typeof document === 'undefined') return;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = 'none';

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), 0);
}

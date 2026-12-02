import { useCallback, useLayoutEffect, useState } from 'react';

export interface ElementSize {
  width: number;
  height: number;
}

export interface UseElementSizeOptions {
  /** Which box to measure. Defaults to `content-box`. */
  box?: 'content-box' | 'border-box';
  /** Value returned before the first measurement. */
  initialSize?: ElementSize;
}

export interface UseElementSizeResult<T extends HTMLElement> {
  /** Callback ref. Attach it with `ref={ref}`. */
  ref: (element: T | null) => void;
  /** The currently attached element, or `null`. */
  node: T | null;
  width: number | undefined;
  height: number | undefined;
  size: ElementSize | undefined;
}

/**
 * Measures an element and keeps the size in state.
 *
 * Unlike a plain `useLayoutEffect(..., [])` with a ref object, this uses a
 * callback ref, so it keeps working when the measured element is mounted
 * later (for example after a query resolves). An effect with empty deps would
 * see an empty ref on the first commit and never run again, leaving the size
 * `undefined` for the rest of the session.
 */
export function useElementSize<T extends HTMLElement = HTMLDivElement>(
  options: UseElementSizeOptions = {},
): UseElementSizeResult<T> {
  const { box = 'content-box', initialSize } = options;
  const [node, setNode] = useState<T | null>(null);
  const [size, setSize] = useState<ElementSize | undefined>(initialSize);

  const ref = useCallback((element: T | null) => {
    setNode(element);
  }, []);

  useLayoutEffect(() => {
    if (!node) return;

    const read = (): void => {
      if (box === 'border-box') {
        setSize({ width: node.offsetWidth, height: node.offsetHeight });
      } else {
        const rect = node.getBoundingClientRect();
        setSize({ width: rect.width, height: rect.height });
      }
    };

    read();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', read);
      return () => window.removeEventListener('resize', read);
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;

      if (box === 'border-box') {
        const border: unknown = entry.borderBoxSize;
        let first: ResizeObserverSize | undefined;
        if (Array.isArray(border)) {
          first = border[0] as ResizeObserverSize | undefined;
        } else if (border) {
          first = border as ResizeObserverSize;
        }

        if (first) {
          setSize({ width: first.inlineSize, height: first.blockSize });
        } else {
          read();
        }
      } else {
        setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
      }
    });

    observer.observe(node, { box });

    return () => observer.disconnect();
  }, [node, box]);

  return {
    ref,
    node,
    width: size?.width,
    height: size?.height,
    size,
  };
}

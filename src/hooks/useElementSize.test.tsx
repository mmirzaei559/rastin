import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useElementSize } from './useElementSize';

class ResizeObserverMock {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', ResizeObserverMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function Box({ show }: { show: boolean }) {
  const { ref, node } = useElementSize<HTMLDivElement>();
  return (
    <>
      {show ? <div data-testid="box" ref={ref} /> : null}
      <span data-testid="status">{node ? 'mounted' : 'empty'}</span>
    </>
  );
}

describe('useElementSize', () => {
  it('picks up an element that mounts after the first render', () => {
    const { rerender } = render(<Box show={false} />);
    expect(screen.getByTestId('status').textContent).toBe('empty');

    rerender(<Box show />);
    expect(screen.getByTestId('status').textContent).toBe('mounted');
  });
});

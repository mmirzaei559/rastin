import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SafeSkeleton } from './SafeSkeleton';

describe('SafeSkeleton', () => {
  it('paints from a CSS variable instead of the theme palette', () => {
    render(<SafeSkeleton data-testid="skeleton" />);
    const element = screen.getByTestId('skeleton');

    expect(element.getAttribute('style')).toContain('var(--skeleton-bg');
    expect(element.getAttribute('data-rastin-skeleton')).toBe('text');
  });

  it('renders a wave overlay', () => {
    const { container } = render(<SafeSkeleton animation="wave" />);
    const root = container.querySelector('[data-rastin-skeleton="text"]');

    expect(root?.querySelector('span')).not.toBeNull();
  });

  it('respects width and height', () => {
    render(<SafeSkeleton data-testid="skeleton" width={120} height={8} variant="rounded" />);
    const style = screen.getByTestId('skeleton').getAttribute('style') ?? '';

    expect(style).toContain('width: 120px');
    expect(style).toContain('height: 8px');
    expect(style).toContain('border-radius: 4px');
  });
});

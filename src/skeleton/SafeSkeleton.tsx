import {
  forwardRef,
  useInsertionEffect,
  type CSSProperties,
  type HTMLAttributes,
} from 'react';

export type SafeSkeletonVariant = 'text' | 'rectangular' | 'rounded' | 'circular';
export type SafeSkeletonAnimation = 'pulse' | 'wave' | false;

export interface SafeSkeletonProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Shape of the placeholder. Defaults to `text`. */
  variant?: SafeSkeletonVariant;
  /** CSS width (numbers are treated as pixels, like MUI). */
  width?: number | string;
  /** CSS height (numbers are treated as pixels, like MUI). */
  height?: number | string;
  /** Animation style. Defaults to `pulse`. */
  animation?: SafeSkeletonAnimation;
}

const STYLE_ID = 'rastin-skeleton-keyframes';

const KEYFRAMES = `
@keyframes rastin-skeleton-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}
@keyframes rastin-skeleton-wave {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}
`;

function useKeyframes(): void {
  useInsertionEffect(() => {
    if (typeof document === 'undefined') return;
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = KEYFRAMES;
    document.head.appendChild(style);
  }, []);
}

function radiusFor(variant: SafeSkeletonVariant): string {
  switch (variant) {
    case 'circular':
      return '50%';
    case 'rectangular':
      return '0';
    case 'rounded':
    case 'text':
    default:
      return '4px';
  }
}

/**
 * A skeleton placeholder that never runs colour math on palette values.
 *
 * MUI components such as `Skeleton` parse the palette colour with the CSS-var
 * theme and crash with "Unsupported `var(--...)` color". This component paints
 * from CSS variables directly, so it is safe with `var(--foreground)`-style
 * themes:
 *
 * - `--skeleton-bg` (fallback `rgba(0, 0, 0, 0.11)`)
 * - `--skeleton-highlight` (fallback `rgba(255, 255, 255, 0.35)`), used by `wave`
 */
export const SafeSkeleton = forwardRef<HTMLSpanElement, SafeSkeletonProps>(
  function SafeSkeleton(
    {
      variant = 'text',
      width,
      height,
      animation = 'pulse',
      className,
      style,
      ...rest
    },
    ref,
  ) {
    useKeyframes();

    const resolvedWidth = width ?? (variant === 'text' ? '100%' : undefined);
    const resolvedHeight = height ?? (variant === 'text' ? '1em' : undefined);

    const baseStyle: CSSProperties = {
      display: 'block',
      position: 'relative',
      overflow: 'hidden',
      backgroundColor: 'var(--skeleton-bg, rgba(0, 0, 0, 0.11))',
      width: resolvedWidth,
      height: resolvedHeight,
      borderRadius: radiusFor(variant),
      ...(animation === 'pulse'
        ? { animation: 'rastin-skeleton-pulse 1.5s ease-in-out 0.5s infinite' }
        : {}),
      ...style,
    };

    return (
      <span
        ref={ref}
        className={className}
        style={baseStyle}
        data-rastin-skeleton={variant}
        aria-hidden={rest['aria-label'] ? undefined : true}
        {...rest}
      >
        {animation === 'wave' ? (
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(90deg, transparent, var(--skeleton-highlight, rgba(255, 255, 255, 0.35)), transparent)',
              animation: 'rastin-skeleton-wave 1.6s ease-in-out infinite',
            }}
          />
        ) : null}
      </span>
    );
  },
);

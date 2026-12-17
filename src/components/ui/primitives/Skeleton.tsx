import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  lines?: number;
  width?: string | number;
  height?: string | number;
  animated?: boolean;
  animation?: 'pulse' | 'wave' | 'shimmer' | 'none';
}

const animationStyles: Record<NonNullable<SkeletonProps['animation']>, string> = {
  pulse: 'animate-skeleton-pulse',
  wave: 'animate-pulse',
  shimmer: 'animate-shimmer',
  none: '',
};

const variantBaseStyles: Record<NonNullable<SkeletonProps['variant']>, string> = {
  text: 'h-4 rounded',
  circular: 'rounded-full',
  rectangular: 'rounded-lg',
  rounded: 'rounded-xl',
};

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      variant = 'text',
      lines = 1,
      width = '100%',
      height,
      animated = true,
      animation = 'shimmer',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const baseStyle = {
      width,
      height: height || undefined,
      background: 'linear-gradient(90deg, var(--color-bg-tertiary) 25%, var(--color-bg-elevated) 50%, var(--color-bg-tertiary) 75%)',
      backgroundSize: '200% 100%',
    } as React.CSSProperties;

    if (lines <= 1) {
      return (
        <div
          ref={ref}
          className={clsx(
            'bg-barber-800',
            variantBaseStyles[variant],
            animated ? animationStyles[animation] : '',
            className
          )}
          style={{ ...baseStyle, ...style }}
          {...props}
        />
      );
    }

    return (
      <div
        ref={ref}
        className={clsx('space-y-2', className)}
        style={style}
        {...props}
      >
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className={clsx(
              'bg-barber-800',
              variantBaseStyles[variant],
              animated ? animationStyles[animation] : '',
              index === lines - 1 && 'w-3/4'
            )}
            style={{
              width: index === lines - 1 ? '75%' : '100%',
              height: variant === 'text' ? '1rem' : undefined,
            }}
          />
        ))}
      </div>
    );
  }
);

Skeleton.displayName = 'Skeleton';

export interface SkeletonTextProps extends Omit<SkeletonProps, 'variant'> {
  lines?: number;
  width?: string | number;
}

export const SkeletonText = forwardRef<HTMLDivElement, SkeletonTextProps>(
  (
    {
      lines = 3,
      width = '100%',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    return (
      <Skeleton
        ref={ref}
        variant="text"
        lines={lines}
        width={width}
        className={className}
        style={style}
        {...props}
      />
    );
  }
);

SkeletonText.displayName = 'Skeleton.Text';

export interface SkeletonCircleProps extends Omit<SkeletonProps, 'variant' | 'lines'> {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | string | number;
}

const circleSizes: Record<string, string> = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-12 h-12',
  xl: 'w-16 h-16',
  '2xl': 'w-24 h-24',
};

export const SkeletonCircle = forwardRef<HTMLDivElement, SkeletonCircleProps>(
  (
    {
      size = 'md',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const sizeClass = circleSizes[size] || (typeof size === 'string' ? size : `${size}px`);

    return (
      <Skeleton
        ref={ref}
        variant="circular"
        className={clsx(sizeClass, className)}
        style={style}
        {...props}
      />
    );
  }
);

SkeletonCircle.displayName = 'Skeleton.Circle';

export interface SkeletonRectProps extends Omit<SkeletonProps, 'variant' | 'lines'> {
  width?: string | number;
  height?: string | number;
}

export const SkeletonRect = forwardRef<HTMLDivElement, SkeletonRectProps>(
  (
    {
      width = '100%',
      height = '1rem',
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    return (
      <Skeleton
        ref={ref}
        variant="rectangular"
        width={width}
        height={height}
        className={className}
        style={style}
        {...props}
      />
    );
  }
);

SkeletonRect.displayName = 'Skeleton.Rect';

export interface SkeletonCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'with-image' | 'with-avatar';
  lines?: number;
  animated?: boolean;
}

export const SkeletonCard = forwardRef<HTMLDivElement, SkeletonCardProps>(
  (
    {
      variant = 'default',
      lines = 3,
      animated = true,
      className = '',
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={clsx('glass-medium rounded-xl p-6 space-y-4', className)}
        {...props}
      >
        {variant === 'with-image' && (
          <SkeletonRect width="100%" height="200px" className="rounded-lg" animated={animated} />
        )}
        {variant === 'with-avatar' && (
          <div className="flex items-center gap-4">
            <SkeletonCircle size="lg" animated={animated} />
            <div className="flex-1 space-y-2">
              <SkeletonText lines={1} width="40%" animated={animated} />
              <SkeletonText lines={1} width="60%" animated={animated} />
            </div>
          </div>
        )}
        <SkeletonText lines={lines} animated={animated} />
      </div>
    );
  }
);

SkeletonCard.displayName = 'Skeleton.Card';
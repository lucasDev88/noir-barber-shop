import { forwardRef } from 'react';
import type { HTMLAttributes, ImgHTMLAttributes, ReactNode } from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { clsx } from 'clsx';

export interface AvatarProps extends ImgHTMLAttributes<HTMLImageElement> {
  alt?: string;
  fallback?: ReactNode;
  fallbackDelay?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  shape?: 'circle' | 'square';
  status?: 'online' | 'offline' | 'busy' | 'away';
  statusPosition?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  statusSize?: 'sm' | 'md' | 'lg';
  border?: boolean;
  borderColor?: string;
  ring?: boolean;
  ringColor?: string;
}

export interface AvatarFallbackProps extends HTMLAttributes<HTMLSpanElement> {
  delay?: number;
}

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  max?: number;
  overlap?: boolean;
}

const sizeStyles: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-6 h-6 text-fluid-xs',
  sm: 'w-8 h-8 text-fluid-sm',
  md: 'w-10 h-10 text-fluid-base',
  lg: 'w-12 h-12 text-fluid-lg',
  xl: 'w-16 h-16 text-fluid-xl',
  '2xl': 'w-24 h-24 text-fluid-2xl',
};

const statusSizeStyles: Record<NonNullable<AvatarProps['statusSize']>, string> = {
  sm: 'w-2 h-2',
  md: 'w-3 h-3',
  lg: 'w-4 h-4',
};

const statusPositionStyles: Record<NonNullable<AvatarProps['statusPosition']>, string> = {
  'bottom-right': 'bottom-0 right-0',
  'bottom-left': 'bottom-0 left-0',
  'top-right': 'top-0 right-0',
  'top-left': 'top-0 left-0',
};

const statusColorStyles: Record<NonNullable<AvatarProps['status']>, string> = {
  online: 'bg-green-500',
  offline: 'bg-barber-500',
  busy: 'bg-red-500',
  away: 'bg-yellow-500',
};

export const Avatar = forwardRef<HTMLImageElement, AvatarProps>(
  (
    {
      src,
      alt = '',
      fallback,
      fallbackDelay = 200,
      size = 'md',
      shape = 'circle',
      status,
      statusPosition = 'bottom-right',
      statusSize = 'md',
      border = false,
      borderColor,
      ring = false,
      ringColor,
      className = '',
      ...props
    },
    ref
  ) => {
    const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-lg';
    const borderClass = border ? 'border-2' : '';
    const borderColorClass = borderColor ? `[border-color:${borderColor}]` : 'border-white/10';
    const ringClass = ring ? 'ring-2 ring-offset-2 ring-offset-barber-950' : '';
    const ringColorClass = ringColor ? `[--ring-color:${ringColor}] ring-[var(--ring-color)]` : 'ring-accent-400/50';

    const statusIndicator = status && (
      <span
        className={clsx(
          'absolute border-2 border-barber-950 rounded-full',
          statusSizeStyles[statusSize],
          statusColorStyles[status],
          statusPositionStyles[statusPosition]
        )}
        aria-label={`Status: ${status}`}
      />
    );

    return (
      <AvatarPrimitive.Root
        className={clsx('relative inline-flex shrink-0', className)}
        {...props}
      >
        <AvatarPrimitive.Image
          ref={ref}
          src={src}
          alt={alt}
          className={clsx(
            'aspect-square object-cover',
            sizeStyles[size],
            shapeClass,
            borderClass,
            borderColorClass,
            ringClass,
            ringColorClass
          )}
        />
        <AvatarPrimitive.Fallback
          delayMs={fallbackDelay}
          className={clsx(
            'flex items-center justify-center bg-barber-800 font-semibold text-white',
            sizeStyles[size],
            shapeClass,
            borderClass,
            borderColorClass,
            ringClass,
            ringColorClass
          )}
        >
          {fallback || (alt ? alt.charAt(0).toUpperCase() : '?')}
        </AvatarPrimitive.Fallback>
        {statusIndicator}
      </AvatarPrimitive.Root>
    );
  }
);

Avatar.displayName = 'Avatar';

export const AvatarImage = AvatarPrimitive.Image;
export const AvatarFallback = forwardRef<HTMLSpanElement, AvatarFallbackProps>(
  ({ children, delay = 200, className = '', ...props }, ref) => {
    return (
      <AvatarPrimitive.Fallback
        ref={ref}
        delayMs={delay}
        className={clsx('flex items-center justify-center bg-barber-800 font-semibold text-white', className)}
        {...props}
      >
        {children}
      </AvatarPrimitive.Fallback>
    );
  }
);

AvatarFallback.displayName = 'Avatar.Fallback';

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  (
    {
      children,
      className = '',
      size = 'md',
      max = 5,
      overlap = true,
      ...props
    },
    ref
  ) => {
    const sizeClass = sizeStyles[size];
    const childrenArray = Array.isArray(children) ? children : [children];
    const visibleChildren = childrenArray.slice(0, max);
    const remainingCount = childrenArray.length - max;

    return (
      <div
        ref={ref}
        className={clsx('flex items-center', overlap ? '-space-x-2' : 'space-x-2', className)}
        {...props}
      >
        {visibleChildren.map((child, index) => (
          <span key={index} className="relative z-[auto]" style={{ zIndex: visibleChildren.length - index }}>
            {child}
          </span>
        ))}
        {remainingCount > 0 && (
          <span
            className={clsx(
              'flex items-center justify-center bg-barber-700 font-semibold text-white border-2 border-barber-950',
              sizeClass,
              'rounded-full'
            )}
            aria-label={`${remainingCount} mais`}
          >
            +{remainingCount}
          </span>
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = 'Avatar.Group';
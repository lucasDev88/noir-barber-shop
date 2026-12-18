import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glassmorphism' | 'glass-light' | 'glass-medium' | 'glass-heavy' | 'elevated';
  shadow?: 'none' | 'light' | 'medium' | 'heavy' | 'glow';
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

const variantStyles: Record<NonNullable<CardProps['variant']>, string> = {
  default: 'bg-barber-900',
  glassmorphism: 'glass-medium',
  'glass-light': 'glass-light',
  'glass-medium': 'glass-medium',
  'glass-heavy': 'glass-heavy',
  elevated: 'bg-barber-800/50 border border-white/10 shadow-elevation-3',
};

const shadowStyles: Record<NonNullable<CardProps['shadow']>, string> = {
  none: '',
  light: 'shadow-glass-light',
  medium: 'shadow-glass-medium',
  heavy: 'shadow-glass-heavy',
  glow: 'shadow-glow',
};

const paddingStyles: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
  xl: 'p-10',
};

const radiusStyles: Record<NonNullable<CardProps['radius']>, string> = {
  none: 'rounded-none',
  sm: 'rounded-md',
  md: 'rounded-lg',
  lg: 'rounded-xl',
  xl: 'rounded-2xl',
  '2xl': 'rounded-3xl',
  full: 'rounded-full',
};

const interactiveStyles = 'hover-lift transition-all duration-300 cursor-pointer';

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      children,
      className = '',
      variant = 'default',
      shadow = 'medium',
      interactive = false,
      padding = 'md',
      radius = 'lg',
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={clsx(
          'relative',
          variantStyles[variant],
          shadowStyles[shadow],
          paddingStyles[padding],
          radiusStyles[radius],
          interactive && interactiveStyles,
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
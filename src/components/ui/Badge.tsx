import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'outline' | 'accent' | 'success' | 'warning';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ children, variant = 'default', size = 'md', dot = false, className = '', ...props }, ref) => {
    const variantStyles = {
      default: 'bg-accent-500/20 text-accent-300 border border-accent-500/30',
      outline: 'bg-transparent text-barber-300 border border-white/10 hover:border-accent-500/50 hover:text-accent-400',
      accent: 'bg-gradient-to-r from-accent-400 to-accent-500 text-barber-950 shadow-accent-glow',
      success: 'bg-green-500/20 text-green-400 border border-green-500/30',
      warning: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
    };

    const sizeStyles = {
      sm: 'px-2 py-0.5 text-fluid-xs',
      md: 'px-3 py-1 text-fluid-xs',
      lg: 'px-4 py-1.5 text-fluid-sm',
    };

    const dotStyles = dot ? 'relative pl-6 before:absolute before:left-2 before:top-1/2 before:-translate-y-1/2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-current' : '';

    return (
      <span
        ref={ref}
        className={clsx(
          'inline-flex items-center gap-1.5 font-semibold rounded-full',
          variantStyles[variant],
          sizeStyles[size],
          dotStyles,
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';
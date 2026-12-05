import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glassmorphism';
  shadow?: 'light' | 'medium' | 'heavy';
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, className, variant = 'default', shadow = 'medium', ...props }, ref) => {
    const baseStyles = 'rounded-xl p-6';

    const variantStyles = {
      default: 'bg-barber-900',
      glassmorphism: 'glassmorphism',
    };

    const shadowStyles = {
      light: 'shadow-glass-light',
      medium: 'shadow-glass-medium',
      heavy: 'shadow-glass-heavy',
    };

    return (
      <div
        ref={ref}
        className={clsx(
          baseStyles,
          variantStyles[variant],
          shadowStyles[shadow],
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
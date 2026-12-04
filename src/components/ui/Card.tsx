import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'pricing' | 'service';
  hover?: boolean;
  popular?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, variant = 'default', hover = false, popular = false, className = '', ...props }, ref) => {
    const variantStyles = {
      default: 'bg-barber-900/50 border border-white/10 rounded-2xl',
      glass: 'glass',
      pricing: 'card-pricing',
      service: 'card-service',
    };

    const hoverStyles = hover ? 'hover:glass-hover hover:-translate-y-2 hover:shadow-glass-hover transition-all duration-500' : '';
    const popularStyles = popular ? 'border-accent-500/30 bg-accent-500/5 shadow-accent-glow' : '';

    return (
      <div
        ref={ref}
        className={clsx(variantStyles[variant], hoverStyles, popularStyles, className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className = '', ...props }, ref) => (
    <div ref={ref} className={clsx('mb-4', className)} {...props} />
  )
);

CardHeader.displayName = 'CardHeader';

export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className = '', ...props }, ref) => (
    <h3
      ref={ref}
      className={clsx('font-display font-semibold text-fluid-lg text-barber-100', className)}
      {...props}
    />
  )
);

CardTitle.displayName = 'CardTitle';

export const CardDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ className = '', ...props }, ref) => (
    <p
      ref={ref}
      className={clsx('text-fluid-sm text-barber-400 mt-1', className)}
      {...props}
    />
  )
);

CardDescription.displayName = 'CardDescription';

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className = '', ...props }, ref) => (
    <div ref={ref} className={clsx('', className)} {...props} />
  )
);

CardContent.displayName = 'CardContent';

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className = '', ...props }, ref) => (
    <div
      ref={ref}
      className={clsx('mt-6 pt-4 border-t border-white/10 flex items-center justify-between', className)}
      {...props}
    />
  )
);

CardFooter.displayName = 'CardFooter';
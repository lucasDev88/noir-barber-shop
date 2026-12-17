import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface CardRootProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glassmorphism' | 'glass-light' | 'glass-medium' | 'glass-heavy' | 'elevated';
  shadow?: 'none' | 'light' | 'medium' | 'heavy' | 'glow';
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {}

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface CardDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {}

export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {}

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {}

export interface CardActionsProps extends HTMLAttributes<HTMLDivElement> {
  justify?: 'start' | 'center' | 'end' | 'between';
  gap?: 'none' | 'sm' | 'md' | 'lg';
}

const variantStyles: Record<NonNullable<CardRootProps['variant']>, string> = {
  default: 'bg-barber-900',
  glassmorphism: 'glass-medium',
  'glass-light': 'glass-light',
  'glass-medium': 'glass-medium',
  'glass-heavy': 'glass-heavy',
  elevated: 'bg-barber-800/50 border border-white/10 shadow-elevation-3',
};

const shadowStyles: Record<NonNullable<CardRootProps['shadow']>, string> = {
  none: '',
  light: 'shadow-glass-light',
  medium: 'shadow-glass-medium',
  heavy: 'shadow-glass-heavy',
  glow: 'shadow-glow',
};

const paddingStyles: Record<NonNullable<CardRootProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
  xl: 'p-10',
};

const radiusStyles: Record<NonNullable<CardRootProps['radius']>, string> = {
  none: 'rounded-none',
  sm: 'rounded-md',
  md: 'rounded-lg',
  lg: 'rounded-xl',
  xl: 'rounded-2xl',
  '2xl': 'rounded-3xl',
  full: 'rounded-full',
};

const interactiveStyles = 'hover-lift transition-all duration-300 cursor-pointer';

export const CardRoot = forwardRef<HTMLDivElement, CardRootProps>(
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

CardRoot.displayName = 'Card.Root';

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ children, className = '', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clsx('mb-4', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

CardHeader.displayName = 'Card.Header';

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ children, className = '', size = 'lg', ...props }, ref) => {
    const sizeStyles: Record<NonNullable<CardTitleProps['size']>, string> = {
      sm: 'text-fluid-lg',
      md: 'text-fluid-xl',
      lg: 'text-fluid-2xl',
      xl: 'text-fluid-3xl',
    };

    return (
      <h3
        ref={ref}
        className={clsx('font-serif font-bold text-white', sizeStyles[size], className)}
        {...props}
      >
        {children}
      </h3>
    );
  }
);

CardTitle.displayName = 'Card.Title';

export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ children, className = '', ...props }, ref) => {
    return (
      <p
        ref={ref}
        className={clsx('mt-2 text-barber-400 text-fluid-sm leading-relaxed', className)}
        {...props}
      >
        {children}
      </p>
    );
  }
);

CardDescription.displayName = 'Card.Description';

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ children, className = '', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clsx('', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

CardContent.displayName = 'Card.Content';

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ children, className = '', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clsx('mt-6 pt-4 border-t border-white/10 flex items-center', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

CardFooter.displayName = 'Card.Footer';

export const CardActions = forwardRef<HTMLDivElement, CardActionsProps>(
  (
    {
      children,
      className = '',
      justify = 'end',
      gap = 'md',
      ...props
    },
    ref
  ) => {
    const justifyStyles: Record<NonNullable<CardActionsProps['justify']>, string> = {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
      between: 'justify-between',
    };

    const gapStyles: Record<NonNullable<CardActionsProps['gap']>, string> = {
      none: 'gap-0',
      sm: 'gap-2',
      md: 'gap-3',
      lg: 'gap-4',
    };

    return (
      <div
        ref={ref}
        className={clsx('flex flex-wrap items-center', justifyStyles[justify], gapStyles[gap], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

CardActions.displayName = 'Card.Actions';

export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Content: CardContent,
  Footer: CardFooter,
  Actions: CardActions,
});
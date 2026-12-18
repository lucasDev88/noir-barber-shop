import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'outline' | 'accent' | 'info';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  dot?: boolean;
  dotColor?: string;
  pill?: boolean;
  removable?: boolean;
  onRemove?: () => void;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
}

const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-full transition-all duration-200';

const variantStyles: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'bg-barber-700 text-white',
  success: 'bg-green-500/20 text-green-400 border border-green-500/30',
  warning: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  error: 'bg-red-500/20 text-red-400 border border-red-500/30',
  outline: 'border border-white/10 text-white hover:bg-white/5',
  accent: 'bg-accent-400/20 text-accent-400 border border-accent-400/30',
  info: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
};

const sizeStyles: Record<NonNullable<BadgeProps['size']>, string> = {
  xs: 'px-2 py-0.5 text-[0.625rem] gap-1',
  sm: 'px-2.5 py-1 text-xs gap-1.5',
  md: 'px-3 py-1.5 text-sm gap-2',
  lg: 'px-4 py-2 text-base gap-2.5',
};

const dotStyles = 'w-1.5 h-1.5 rounded-full flex-shrink-0';
const removableStyles = 'ml-1.5 p-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer';
const iconStyles = 'flex-shrink-0';

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      children,
      className = '',
      variant = 'default',
      size = 'md',
      dot = false,
      dotColor,
      pill = true,
      removable = false,
      onRemove,
      icon,
      iconPosition = 'left',
      ...props
    },
    ref
  ) => {
    const borderRadius = pill ? 'rounded-full' : 'rounded-lg';

    return (
      <span
        ref={ref}
        className={clsx(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          borderRadius,
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={clsx(dotStyles, dotColor && `[background-color:${dotColor}]`)}
            aria-hidden="true"
          />
        )}
        {icon && iconPosition === 'left' && <span className={iconStyles} aria-hidden="true">{icon}</span>}
        <span>{children}</span>
        {icon && iconPosition === 'right' && <span className={iconStyles} aria-hidden="true">{icon}</span>}
        {removable && onRemove && (
          <button
            type="button"
            className={removableStyles}
            onClick={onRemove}
            aria-label="Remover"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </span>
    );
  }
);

Badge.displayName = 'Badge';
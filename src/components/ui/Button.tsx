import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'gradient' | 'glass' | 'subtle';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  loadingPosition?: 'left' | 'center' | 'right';
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  ripple?: boolean;
}

type ButtonVariant = NonNullable<ButtonProps['variant']>;
type ButtonSize = NonNullable<ButtonProps['size']>;

const baseStyles = 'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-300 focus-visible-ring disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden';

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-accent-400 text-barber-950 hover:bg-accent-300 rounded-2xl active:bg-accent-500 shadow-glow',
  secondary: 'bg-barber-800 text-white border rounded-2xl border-white/10 hover:bg-barber-700 hover:border-white/20 active:bg-barber-600',
  ghost: 'text-white hover:bg-white/5 rounded-2xl active:bg-white/10',
  outline: 'bg-transparent border border-white/10 text-barber-300 rounded-2xl hover:border-accent-400/50 hover:text-accent-400 hover:bg-white/5 active:bg-white/10',
  gradient: 'bg-gradient-to-r from-accent-400 rounded-2xl via-accent-500 to-accent-400 text-barber-950 bg-[length:200%_100%] animate-gradient-shift hover:shadow-glow-lg active:from-accent-500 active:via-accent-600',
  glass: 'glass-medium rounded-2xl text-white hover:glass-heavy hover:border-accent-400/30 active:bg-white/5',
  subtle: 'bg-accent-muted rounded-2xl text-accent-400 border border-accent-400/20 hover:bg-accent-400/20 hover:border-accent-400/40 active:bg-accent-400/30',
};

const sizeStyles: Record<ButtonSize, string> = {
  xs: 'px-3 py-1.5 text-fluid-xs gap-1.5',
  sm: 'px-4 py-2 text-fluid-sm gap-2',
  md: 'px-6 py-3 text-fluid-sm gap-2',
  lg: 'px-8 py-4 text-fluid-base gap-2.5',
  xl: 'px-10 py-5 text-fluid-lg gap-3',
};

const loadingStyles = {
  left: 'justify-start pr-8',
  center: 'justify-center',
  right: 'justify-end pl-8',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      loadingPosition = 'center',
      leftIcon,
      rightIcon,
      iconPosition = 'left',
      fullWidth = false,
      ripple = false,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const widthStyles = fullWidth ? 'w-full' : '';
    const rippleClass = ripple ? 'ripple' : '';

    const renderContent = () => {
      if (loading) {
        const spinner = (
          <svg
            className="animate-spin h-4 w-4 sm:h-5 sm:w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        );

        if (loadingPosition === 'center') {
          return <span className="flex items-center gap-2">{spinner}<span>Carregando...</span></span>;
        }

        return (
          <span className={clsx('flex items-center gap-2', loadingStyles[loadingPosition])}>
            {loadingPosition === 'left' && spinner}
            <span>{children}</span>
            {loadingPosition === 'right' && spinner}
          </span>
        );
      }

      const iconLeft = iconPosition === 'left' ? leftIcon : rightIcon;
      const iconRight = iconPosition === 'right' ? rightIcon : leftIcon;

      return (
        <span className="flex items-center gap-2">
          {iconLeft && <span className="flex-shrink-0" aria-hidden="true">{iconLeft}</span>}
          <span>{children}</span>
          {iconRight && <span className="flex-shrink-0" aria-hidden="true">{iconRight}</span>}
        </span>
      );
    };

    return (
      <button
        ref={ref}
        className={clsx(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          widthStyles,
          rippleClass,
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {renderContent()}
        {ripple && (
          <span className="ripple-effect absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            <span className="ripple-circle absolute rounded-full bg-white/30 transform scale-0 transition-transform duration-500 ease-out" />
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
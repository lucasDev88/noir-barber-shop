import { forwardRef, useRef, useCallback } from 'react';
import type { ButtonHTMLAttributes, MouseEvent } from 'react';
import { clsx } from 'clsx';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'gradient' | 'glass';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  ripple?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className = '',
      disabled,
      ripple = true,
      onMouseDown,
      ...props
    },
    ref
  ) => {
    const rippleRef = useRef<HTMLButtonElement>(null);

    const handleMouseDown = useCallback((e: MouseEvent<HTMLButtonElement>) => {
      if (!ripple || !rippleRef.current) return;

      const rect = rippleRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Create ripple element
      const rippleEl = document.createElement('span');
      rippleEl.className = 'absolute rounded-full bg-white/30 pointer-events-none';
      rippleEl.style.cssText = `
        left: ${x}px;
        top: ${y}px;
        width: 0;
        height: 0;
        transform: translate(-50%, -50%);
        animation: ripple 0.6s ease-out forwards;
      `;
      rippleRef.current.appendChild(rippleEl);

      // Clean up after animation
      setTimeout(() => rippleEl.remove(), 600);

      onMouseDown?.(e);
    }, [ripple, onMouseDown]);

    const baseStyles = 'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-300 focus-visible-ring disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden active:scale-[0.97]';

    const variantStyles = {
      primary: 'bg-accent-400 text-barber-950 hover:bg-accent-300 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] active:bg-accent-500',
      secondary: 'bg-barber-800 text-white border border-white/10 hover:bg-barber-700 hover:border-white/20',
      ghost: 'text-barber-300 hover:text-white hover:bg-white/5',
      outline: 'text-barber-300 border border-white/10 hover:border-accent-400/50 hover:text-accent-400 hover:bg-white/5',
      gradient: `
        bg-gradient-to-r from-accent-400 via-accent-500 to-accent-600
        bg-[length:200%_200%]
        text-barber-950
        animate-gradient-shift
        hover:shadow-[0_0_30px_rgba(245,158,11,0.5)]
        hover:shadow-accent-400/30
        active:scale-[0.97]
      `,
      glass: `
        glassmorphism
        text-white
        border border-white/10
        hover:border-accent-400/50
        hover:bg-white/5
        hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]
        active:scale-[0.97]
      `,
    };

    const sizeStyles = {
      sm: 'px-4 py-2 text-fluid-xs',
      md: 'px-6 py-3 text-fluid-sm',
      lg: 'px-8 py-4 text-fluid-base',
      xl: 'px-10 py-5 text-fluid-lg',
    };

    const widthStyles = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={(el) => {
          rippleRef.current = el;
          if (ref) {
            if (typeof ref === 'function') ref(el);
            else ref.current = el;
          }
        }}
        className={clsx(baseStyles, variantStyles[variant], sizeStyles[size], widthStyles, className)}
        disabled={disabled || loading}
        onMouseDown={handleMouseDown}
        {...props}
      >
        {loading ? (
          <>
            <svg
              className="animate-spin h-4 w-4"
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
            <span>Carregando...</span>
          </>
        ) : (
          <>
            {leftIcon && <span className="flex-shrink-0" aria-hidden="true">{leftIcon}</span>}
            <span>{children}</span>
            {rightIcon && <span className="flex-shrink-0" aria-hidden="true">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
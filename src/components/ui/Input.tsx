import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: 'default' | 'outline';
  error?: boolean;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant = 'outline', error = false, fullWidth = false, ...props }, ref) => {
    const baseStyles = 'px-4 py-3 rounded-xl transition-all duration-300 focus-visible-ring';

    const variantStyles = {
      default: 'bg-barber-800 border border-barber-700 placeholder-barber-500',
      outline: 'bg-transparent border border-white/10 placeholder-barber-500 hover:border-accent-400/50 focus:border-accent-400',
    };

    const errorStyles = error ? 'border-red-500 focus:border-red-500' : '';
    const widthStyles = fullWidth ? 'w-full' : '';

    return (
      <input
        ref={ref}
        className={clsx(baseStyles, variantStyles[variant], errorStyles, widthStyles, className)}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';
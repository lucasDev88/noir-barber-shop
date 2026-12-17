import { forwardRef, useId, useState } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  error?: string;
  leftElement?: ReactNode;
  rightElement?: ReactNode;
  characterCount?: boolean;
  maxLength?: number;
  floatingLabel?: boolean;
  variant?: 'default' | 'outline' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const baseStyles = 'transition-all duration-300 focus-visible-ring bg-barber-800/50 border border-white/10 placeholder-barber-500';

const variantStyles: Record<NonNullable<InputProps['variant']>, string> = {
  default: 'bg-barber-800 border-barber-700',
  outline: 'bg-transparent border-white/10 hover:border-accent-400/50',
  filled: 'bg-barber-800/80 border-transparent hover:bg-barber-800',
};

const sizeStyles: Record<NonNullable<InputProps['size']>, string> = {
  sm: 'px-3 py-2 text-fluid-xs',
  md: 'px-4 py-3 text-fluid-sm',
  lg: 'px-5 py-4 text-fluid-base',
};

const errorStyles = 'border-red-500 focus:border-red-500 focus:ring-red-500/20';
const disabledStyles = 'opacity-50 cursor-not-allowed';
const floatingLabelStyles = 'peer';

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      leftElement,
      rightElement,
      characterCount = false,
      maxLength,
      floatingLabel = false,
      variant = 'outline',
      size = 'md',
      fullWidth = false,
      className = '',
      id: providedId,
      disabled,
      required,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const helperId = `${id}-helper`;
    const errorId = `${id}-error`;
    const [isFocused, setIsFocused] = useState(false);
    const initialValue = typeof props.value === 'string' ? props.value :
                         typeof props.defaultValue === 'string' ? props.defaultValue : '';
    const [value, setValue] = useState(initialValue);

    const hasValue = value.length > 0;
    const isFloatingActive = floatingLabel && (hasValue || isFocused);
    const showCharacterCount = characterCount && maxLength;
    const currentLength = value.length;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      setValue(newValue);
      props.onChange?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      props.onBlur?.(e);
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      props.onFocus?.(e);
    };

    const widthStyles = fullWidth ? 'w-full' : '';

    const inputClasses = clsx(
      baseStyles,
      variantStyles[variant],
      sizeStyles[size],
      widthStyles,
      error ? errorStyles : '',
      disabled ? disabledStyles : '',
      floatingLabel ? floatingLabelStyles : '',
      className
    );

    const labelClasses = clsx(
      'absolute left-4 top-1/2 -translate-y-1/2 text-barber-400 transition-all duration-200 pointer-events-none peer-placeholder-shown:top-1/2 peer-placeholder-shown:translate-y-1/2 peer-placeholder-shown:text-fluid-sm',
      floatingLabel && 'top-1/2 translate-y-1/2',
      isFloatingActive && 'top-1 -translate-y-full text-fluid-xs text-accent-400',
      error && 'text-red-400',
      disabled && 'opacity-50'
    );

    return (
      <div className={clsx('relative', fullWidth && 'w-full')}>
        {label && (
          <label
            htmlFor={id}
            className={labelClasses}
          >
            {label}
            {required && <span className="text-red-400 ml-1" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {leftElement && (
            <div className="absolute left-3 flex items-center pointer-events-none text-barber-500" aria-hidden="true">
              {leftElement}
            </div>
          )}
          <input
            ref={ref}
            id={id}
            className={clsx(
              inputClasses,
              leftElement && 'pl-10',
              rightElement && 'pr-10',
              floatingLabel && 'pt-5 pb-1'
            )}
            aria-describedby={clsx(helperText && !error ? helperId : '', error ? errorId : '')}
            aria-invalid={!!error}
            aria-required={required}
            disabled={disabled}
            onChange={handleChange}
            onBlur={handleBlur}
            onFocus={handleFocus}
            value={value}
            {...props}
          />
          {rightElement && (
            <div className="absolute right-3 flex items-center pointer-events-none text-barber-500" aria-hidden="true">
              {rightElement}
            </div>
          )}
          {showCharacterCount && (
            <span className="absolute right-3 text-fluid-xs text-barber-500" aria-hidden="true">
              {currentLength}/{maxLength}
            </span>
          )}
        </div>
        {error && (
          <p id={errorId} className="mt-1.5 text-fluid-xs text-red-400 flex items-center gap-1" role="alert">
            <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={helperId} className="mt-1.5 text-fluid-xs text-barber-500">
            {helperText}
          </p>
        )}
        {showCharacterCount && !rightElement && (
          <p className="mt-1.5 text-fluid-xs text-barber-500 text-right" aria-hidden="true">
            {currentLength}/{maxLength}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
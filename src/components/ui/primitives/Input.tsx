import { forwardRef, useId, useState } from 'react';
import type { InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react';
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

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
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
  rows?: number;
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

// Normal label styles (when not floating)
const normalLabelStyles = 'block mb-1.5 text-fluid-sm font-medium text-gray-300';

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

    const controlled = props.value !== undefined;
    const initialValue = typeof props.defaultValue === 'string' ? props.defaultValue : '';
    const [uncontrolledValue, setUncontrolledValue] = useState(initialValue);

    const value = controlled ? (props.value as string) : uncontrolledValue;
    const hasValue = value.length > 0;
    const isFloatingActive = floatingLabel && (hasValue || isFocused);
    const showCharacterCount = characterCount && maxLength;
    const currentLength = value.length;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!controlled) {
        setUncontrolledValue(e.target.value);
      }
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

    // Floating label: absolute positioning inside input
    // Normal label: block above input
    const floatingLabelClasses = clsx(
      'absolute left-4 top-1/2 -translate-y-1/2 text-barber-400 transition-all duration-200 pointer-events-none',
      'peer-placeholder-shown:top-1/2 peer-placeholder-shown:translate-y-1/2 peer-placeholder-shown:text-fluid-sm',
      'top-1/2 translate-y-1/2',
      isFloatingActive && 'top-1 -translate-y-full text-fluid-xs text-accent-400',
      error && 'text-red-400',
      disabled && 'opacity-50'
    );

    const normalLabelClasses = clsx(
      normalLabelStyles,
      error && 'text-red-400',
      disabled && 'opacity-50'
    );

    const labelClasses = floatingLabel ? floatingLabelClasses : normalLabelClasses;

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

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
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
      rows = 4,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const helperId = `${id}-helper`;
    const errorId = `${id}-error`;
    const [isFocused, setIsFocused] = useState(false);

    const controlled = props.value !== undefined;
    const initialValue = typeof props.defaultValue === 'string' ? props.defaultValue : '';
    const [uncontrolledValue, setUncontrolledValue] = useState(initialValue);

    const value = controlled ? (props.value as string) : uncontrolledValue;
    const hasValue = value.length > 0;
    const isFloatingActive = floatingLabel && (hasValue || isFocused);
    const showCharacterCount = characterCount && maxLength;
    const currentLength = value.length;

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (!controlled) {
        setUncontrolledValue(e.target.value);
      }
      props.onChange?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(false);
      props.onBlur?.(e);
    };

    const handleFocus = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(true);
      props.onFocus?.(e);
    };

    const widthStyles = fullWidth ? 'w-full' : '';

    const textareaClasses = clsx(
      baseStyles,
      variantStyles[variant],
      sizeStyles[size],
      widthStyles,
      error ? errorStyles : '',
      disabled ? disabledStyles : '',
      floatingLabel ? floatingLabelStyles : '',
      'resize-y min-h-[100px]',
      className
    );

    const floatingLabelClasses = clsx(
      'absolute left-4 top-3 text-barber-400 transition-all duration-200 pointer-events-none',
      'top-3',
      isFloatingActive && 'top-1 -translate-y-1 text-fluid-xs text-accent-400',
      error && 'text-red-400',
      disabled && 'opacity-50'
    );

    const normalLabelClasses = clsx(
      normalLabelStyles,
      error && 'text-red-400',
      disabled && 'opacity-50'
    );

    const labelClasses = floatingLabel ? floatingLabelClasses : normalLabelClasses;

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
        <div className="relative">
          <textarea
            ref={ref}
            id={id}
            className={clsx(
              textareaClasses,
              leftElement && 'pl-10',
              rightElement && 'pr-10',
              floatingLabel && 'pt-6'
            )}
            aria-describedby={clsx(helperText && !error ? helperId : '', error ? errorId : '')}
            aria-invalid={!!error}
            aria-required={required}
            disabled={disabled}
            onChange={handleChange}
            onBlur={handleBlur}
            onFocus={handleFocus}
            value={value}
            rows={rows}
            {...props}
          />
          {leftElement && (
            <div className="absolute left-3 top-3 flex items-center pointer-events-none text-barber-500" aria-hidden="true">
              {leftElement}
            </div>
          )}
          {rightElement && (
            <div className="absolute right-3 top-3 flex items-center pointer-events-none text-barber-500" aria-hidden="true">
              {rightElement}
            </div>
          )}
          {showCharacterCount && (
            <span className="absolute bottom-2 right-3 text-fluid-xs text-barber-500" aria-hidden="true">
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
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
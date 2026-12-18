import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  min?: number;
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
  labelFormatter?: (value: number, max: number) => string;
  animated?: boolean;
  indeterminate?: boolean;
  striped?: boolean;
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'full';
}

export interface CircularProgressProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  min?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  strokeWidth?: number;
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'error';
  showLabel?: boolean;
  labelFormatter?: (value: number, max: number) => string;
  animated?: boolean;
  indeterminate?: boolean;
  cap?: 'butt' | 'round' | 'square';
}

const sizeStyles: Record<NonNullable<ProgressProps['size']>, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
  xl: 'h-6',
};

const variantStyles: Record<NonNullable<ProgressProps['variant']>, { track: string; bar: string }> = {
  default: { track: 'bg-barber-700', bar: 'bg-accent-400' },
  accent: { track: 'bg-accent-400/20', bar: 'bg-accent-400' },
  success: { track: 'bg-green-500/20', bar: 'bg-green-500' },
  warning: { track: 'bg-yellow-500/20', bar: 'bg-yellow-500' },
  error: { track: 'bg-red-500/20', bar: 'bg-red-500' },
};

const radiusStyles: Record<NonNullable<ProgressProps['radius']>, string> = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
};

const circularSizeStyles: Record<NonNullable<CircularProgressProps['size']>, { size: string; stroke: number; fontSize: string }> = {
  sm: { size: 'w-10 h-10', stroke: 3, fontSize: 'text-fluid-xs' },
  md: { size: 'w-14 h-14', stroke: 4, fontSize: 'text-fluid-sm' },
  lg: { size: 'w-20 h-20', stroke: 5, fontSize: 'text-fluid-base' },
  xl: { size: 'w-28 h-28', stroke: 6, fontSize: 'text-fluid-lg' },
};

const circularVariantStyles: Record<NonNullable<CircularProgressProps['variant']>, { track: string; bar: string }> = {
  default: { track: 'stroke-barber-700', bar: 'stroke-accent-400' },
  accent: { track: 'stroke-accent-400/20', bar: 'stroke-accent-400' },
  success: { track: 'stroke-green-500/20', bar: 'stroke-green-500' },
  warning: { track: 'stroke-yellow-500/20', bar: 'stroke-yellow-500' },
  error: { track: 'stroke-red-500/20', bar: 'stroke-red-500' },
};

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      value = 0,
      max = 100,
      min = 0,
      variant = 'default',
      size = 'md',
      showLabel = false,
      labelFormatter,
      animated = false,
      indeterminate = false,
      striped = false,
      radius = 'full',
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const clampedValue = Math.max(min, Math.min(max, value));
    const percentage = max > min ? ((clampedValue - min) / (max - min)) * 100 : 0;
    const { track: trackStyle, bar } = variantStyles[variant];

    return (
      <div
        ref={ref}
        className={clsx('relative w-full', className)}
        {...props}
      >
        <div
          className={clsx(
            'overflow-hidden bg-barber-800 border border-white/10',
            sizeStyles[size],
            radiusStyles[radius],
            trackStyle
          )}
          role="progressbar"
          aria-valuenow={indeterminate ? undefined : clampedValue}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-label={labelFormatter ? labelFormatter(clampedValue, max) : `${Math.round(percentage)}%`}
        >
          <div
            className={clsx(
              'h-full transition-all duration-500 ease-out',
              bar,
              radiusStyles[radius],
              indeterminate
                ? 'animate-shimmer w-1/3'
                : `w-[${percentage}%]`,
              animated && !indeterminate && 'animate-progress-fill',
              striped && 'bg-[linear-gradient(45deg,rgba(255,255,255,.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,.15)_50%,rgba(255,255,255,.15)_75%,transparent_75%,transparent)] bg-[length:1rem_1rem] animate-shimmer'
            )}
            style={{ '--progress-value': `${percentage}%` } as React.CSSProperties}
          />
        </div>
        {showLabel && (
          <div className="mt-1.5 text-fluid-xs text-barber-400 text-right">
            {labelFormatter ? labelFormatter(clampedValue, max) : `${Math.round(percentage)}%`}
          </div>
        )}
        {children}
      </div>
    );
  }
);

Progress.displayName = 'Progress';

export const CircularProgress = forwardRef<HTMLDivElement, CircularProgressProps>(
  (
    {
      value = 0,
      max = 100,
      min = 0,
      size = 'md',
      strokeWidth: _strokeWidth = 4,
      variant = 'default',
      showLabel = true,
      labelFormatter,
      animated = false,
      indeterminate = false,
      cap = 'round',
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const clampedValue = Math.max(min, Math.min(max, value));
    const percentage = max > min ? ((clampedValue - min) / (max - min)) * 100 : 0;
    const { size: sizeClass, stroke, fontSize } = circularSizeStyles[size];
    const { track, bar } = circularVariantStyles[variant];
    const radius = (parseInt(sizeClass.match(/\d+/)?.[0] || '14') * 16 - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    return (
      <div
        ref={ref}
        className={clsx('relative inline-flex items-center justify-center', className)}
        {...props}
      >
        <svg className={sizeClass} viewBox="0 0 32 32" role="img" aria-label={labelFormatter ? labelFormatter(clampedValue, max) : `${Math.round(percentage)}%`}>
          <circle
            className={clsx(track, 'fill-none')}
            cx="16"
            cy="16"
            r={radius}
            strokeWidth={stroke}
            strokeLinecap={cap}
          />
          <circle
            className={clsx(
              bar,
              'fill-none transition-all duration-500 ease-out',
              animated && !indeterminate && 'animate-progress-fill',
              indeterminate && 'animate-spin'
            )}
            cx="16"
            cy="16"
            r={radius}
            strokeWidth={stroke}
            strokeLinecap={cap}
            strokeDasharray={circumference}
            strokeDashoffset={indeterminate ? 0 : offset}
            style={{ '--progress-value': `${percentage}%` } as React.CSSProperties}
            transform="rotate(-90 16 16)"
          />
        </svg>
        {showLabel && (
          <div className={clsx('absolute flex items-center justify-center', fontSize)}>
            {labelFormatter ? labelFormatter(clampedValue, max) : `${Math.round(percentage)}%`}
          </div>
        )}
        {children}
      </div>
    );
  }
);

CircularProgress.displayName = 'CircularProgress';
import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import { clsx } from 'clsx';

export interface SliderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'value'> {
  min?: number;
  max?: number;
  step?: number;
  value?: number | number[];
  defaultValue?: number | number[];
  onValueChange?: (value: number | number[]) => void;
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  inverted?: boolean;
  marks?: { value: number; label?: string }[];
  showTooltip?: boolean;
  tooltipFormatter?: (value: number) => string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'error';
}

const sizeStyles: Record<NonNullable<SliderProps['size']>, { track: string; thumb: string; range: string }> = {
  sm: { track: 'h-1', thumb: 'w-4 h-4', range: 'h-1' },
  md: { track: 'h-1.5', thumb: 'w-5 h-5', range: 'h-1.5' },
  lg: { track: 'h-2', thumb: 'w-6 h-6', range: 'h-2' },
};

const variantStyles: Record<NonNullable<SliderProps['variant']>, { track: string; range: string; thumb: string }> = {
  default: {
    track: 'bg-barber-700',
    range: 'bg-accent-400',
    thumb: 'bg-white border border-white/20',
  },
  accent: {
    track: 'bg-accent-400/20',
    range: 'bg-accent-400',
    thumb: 'bg-accent-400 border border-accent-400',
  },
  success: {
    track: 'bg-green-500/20',
    range: 'bg-green-500',
    thumb: 'bg-green-500 border border-green-500',
  },
  warning: {
    track: 'bg-yellow-500/20',
    range: 'bg-yellow-500',
    thumb: 'bg-yellow-500 border border-yellow-500',
  },
  error: {
    track: 'bg-red-500/20',
    range: 'bg-red-500',
    thumb: 'bg-red-500 border border-red-500',
  },
};

export const Slider = forwardRef<HTMLDivElement, SliderProps>(
  (
    {
      min = 0,
      max = 100,
      step = 1,
      value,
      defaultValue,
      onValueChange,
      orientation = 'horizontal',
      disabled = false,
      inverted = false,
      marks,
      showTooltip = false,
      tooltipFormatter,
      size = 'md',
      variant = 'default',
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const { track, thumb, range } = sizeStyles[size];
    const { track: variantTrack, range: variantRange, thumb: variantThumb } = variantStyles[variant];

    const isControlled = value !== undefined;
    const values = isControlled
      ? (Array.isArray(value) ? value : [value])
      : defaultValue
        ? (Array.isArray(defaultValue) ? defaultValue : [defaultValue])
        : [min];

    const isRange = values.length > 1;

    const getThumbStyle = (index: number) => {
      const val = values[index];
      const percentage = ((val - min) / (max - min)) * 100;
      return orientation === 'horizontal'
        ? { left: `${percentage}%`, transform: 'translateX(-50%)' }
        : { bottom: `${percentage}%`, transform: 'translateY(50%)' };
    };

    const getRangeStyle = () => {
      if (!isRange) return {};
      const start = ((values[0] - min) / (max - min)) * 100;
      const end = ((values[1] - min) / (max - min)) * 100;
      return orientation === 'horizontal'
        ? { left: `${start}%`, width: `${end - start}%` }
        : { bottom: `${start}%`, height: `${end - start}%` };
    };

    const handleValueChange = (newValues: number[]) => {
      const result = isRange ? newValues : newValues[0];
      onValueChange?.(result);
    };

    const marksWithLabels = marks?.map((mark) => ({
      ...mark,
      percentage: ((mark.value - min) / (max - min)) * 100,
    }));

    return (
      <div
        ref={ref}
        className={clsx('relative', orientation === 'vertical' && 'h-64 w-auto', className)}
        {...props}
      >
        <SliderPrimitive.Root
          min={min}
          max={max}
          step={step}
          value={values as [number, number] | [number]}
          onValueChange={handleValueChange}
          orientation={orientation}
          disabled={disabled}
          inverted={inverted}
          dir="ltr"
          className={clsx('relative flex', orientation === 'horizontal' ? 'w-full' : 'h-full items-center')}
        >
          <SliderPrimitive.Track className={clsx('relative flex-1 rounded-full bg-barber-800 border border-white/10', track, variantTrack)}>
            <SliderPrimitive.Range
              className={clsx('absolute rounded-full', range, variantRange, getRangeStyle())}
            />
            {marksWithLabels && marksWithLabels.map((mark, index) => (
              <span
                key={index}
                className={clsx(
                  'absolute w-px h-px bg-barber-500',
                  orientation === 'horizontal'
                    ? 'bottom-0 left-[calc(var(--percentage)*1%)] translate-x-[-50%]'
                    : 'right-0 bottom-[calc(var(--percentage)*1%)] translate-y-[50%]',
                  'opacity-50'
                )}
                style={{ '--percentage': `${mark.percentage}` } as React.CSSProperties}
              />
            ))}
          </SliderPrimitive.Track>
          {values.map((_, index) => (
            <SliderPrimitive.Thumb
              key={index}
              // @ts-expect-error - Radix Slider Thumb accepts index prop
              index={index}
              className={clsx(
                'relative block rounded-full shadow-lg border-2 border-white',
                'transition-transform duration-100 ease-out',
                'focus-visible-ring focus-visible:ring-accent-400',
                'active:scale-110',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                thumb,
                variantThumb,
                getThumbStyle(index)
              )}
            >
              {showTooltip && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-barber-900 text-fluid-xs text-white rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  {tooltipFormatter ? tooltipFormatter(values[index]) : values[index]}
                </div>
              )}
            </SliderPrimitive.Thumb>
          ))}
        </SliderPrimitive.Root>
        {marksWithLabels && marksWithLabels.map((mark, index) => (
          <span
            key={index}
            className={clsx(
              'absolute text-fluid-xs text-barber-500 whitespace-nowrap',
              orientation === 'horizontal'
                ? 'top-full mt-1 left-[calc(var(--percentage)*1%)] translate-x-[-50%]'
                : 'right-full mr-2 bottom-[calc(var(--percentage)*1%)] translate-y-[50%]'
            )}
            style={{ '--percentage': `${mark.percentage}` } as React.CSSProperties}
          >
            {mark.label || mark.value}
          </span>
        ))}
        {children}
      </div>
    );
  }
);

Slider.displayName = 'Slider';

export const SliderRoot = SliderPrimitive.Root;
export const SliderTrack = SliderPrimitive.Track;
export const SliderRange = SliderPrimitive.Range;
export const SliderThumb = SliderPrimitive.Thumb;
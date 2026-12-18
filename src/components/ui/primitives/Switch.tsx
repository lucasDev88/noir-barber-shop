import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { clsx } from 'clsx';

export interface SwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  label?: string;
  labelPosition?: 'left' | 'right';
  description?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

const sizeStyles: Record<NonNullable<SwitchProps['size']>, { track: string; thumb: string; gap: string }> = {
  sm: { track: 'w-8 h-4', thumb: 'w-3 h-3', gap: 'gap-2' },
  md: { track: 'w-11 h-6', thumb: 'w-5 h-5', gap: 'gap-3' },
  lg: { track: 'w-14 h-7', thumb: 'w-6 h-6', gap: 'gap-4' },
};

const labelPositionStyles: Record<NonNullable<SwitchProps['labelPosition']>, string> = {
  left: 'flex-row-reverse',
  right: 'flex-row',
};

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      label,
      labelPosition = 'right',
      description,
      size = 'md',
      disabled = false,
      required = false,
      name,
      value = 'on',
      checked,
      defaultChecked,
      onCheckedChange,
      className = '',
      id: providedId,
      ...props
    },
    ref
  ) => {
    const { track, thumb, gap } = sizeStyles[size];

    const switchId = providedId || `switch-${name || Math.random().toString(36).slice(2, 9)}`;
    const descriptionId = `${switchId}-description`;

    return (
      <label
        className={clsx('inline-flex items-center cursor-pointer', labelPositionStyles[labelPosition], gap, className)}
        htmlFor={switchId}
      >
        <SwitchPrimitive.Root
          ref={ref}
          id={switchId}
          name={name}
          value={value}
          checked={checked}
          defaultChecked={defaultChecked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
          required={required}
          className={clsx(
            'relative inline-flex items-center',
            'bg-barber-700',
            'rounded-full',
            'transition-colors duration-200',
            'focus-visible-ring',
            'data-[state=checked]:bg-accent-400',
            'data-[state=unchecked]:bg-barber-700',
            'data-[disabled]:opacity-50',
            'data-[disabled]:cursor-not-allowed',
            track
          )}
          aria-describedby={description ? descriptionId : undefined}
          {...props}
        >
          <SwitchPrimitive.Thumb
            className={clsx(
              'flex items-center justify-center',
              'bg-white',
              'rounded-full',
              'shadow-lg',
              'transition-transform duration-200 cubic-bezier(0.25, 0.46, 0.45, 0.94)',
              'data-[state=checked]:translate-x-full',
              'data-[state=unchecked]:translate-x-0',
              'data-[state=checked]:bg-accent-400',
              thumb
            )}
          >
            <svg className="w-3 h-3 text-barber-950" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </SwitchPrimitive.Thumb>
          <input
            type="hidden"
            name={name}
            value={value}
            checked={checked}
            disabled={disabled}
          />
        </SwitchPrimitive.Root>
        {(label || description) && (
          <div className="flex flex-col leading-tight">
            {label && (
              <span className={clsx('font-medium text-white', disabled && 'opacity-50')}>
                {label}
              </span>
            )}
            {description && (
              <span id={descriptionId} className="text-fluid-xs text-barber-500">
                {description}
              </span>
            )}
          </div>
        )}
      </label>
    );
  }
);

Switch.displayName = 'Switch';

export const SwitchRoot = SwitchPrimitive.Root;
export const SwitchThumb = SwitchPrimitive.Thumb;
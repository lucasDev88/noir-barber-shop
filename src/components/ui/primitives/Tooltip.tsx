import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { clsx } from 'clsx';

export interface TooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'content'> {
  content: ReactNode;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  alignOffset?: number;
  delayDuration?: number;
  skipDelayDuration?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  arrow?: boolean;
  arrowSize?: number;
}

export interface TooltipTriggerProps extends HTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  'aria-label'?: string;
}

export interface TooltipContentProps extends HTMLAttributes<HTMLDivElement> {
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  alignOffset?: number;
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  arrow?: boolean;
  arrowSize?: number;
  className?: string;
}

const sizeStyles: Record<NonNullable<TooltipProps['size']>, string> = {
  sm: 'px-2 py-1 text-fluid-xs',
  md: 'px-3 py-1.5 text-fluid-sm',
  lg: 'px-4 py-2 text-fluid-base',
};

const variantStyles: Record<NonNullable<TooltipProps['variant']>, string> = {
  default: 'bg-barber-900 text-white border border-white/10 shadow-elevation-3',
  accent: 'bg-accent-400 text-barber-950 shadow-glow',
  success: 'bg-green-500 text-white shadow-[0_0_20px_rgba(34,197,94,0.3)]',
  warning: 'bg-yellow-500 text-barber-950 shadow-[0_0_20px_rgba(234,179,8,0.3)]',
  error: 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)]',
};

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      content,
      children,
      side = 'top',
      align = 'center',
      sideOffset = 8,
      alignOffset = 0,
      delayDuration = 200,
      skipDelayDuration = 100,
      open,
      defaultOpen,
      onOpenChange,
      variant = 'default',
      size = 'md',
      arrow = true,
      arrowSize = 6,
      className = '',
      ...props
    },
    _ref
  ) => {
    return (
      <TooltipPrimitive.Provider
        delayDuration={delayDuration}
        skipDelayDuration={skipDelayDuration}
      >
        <TooltipPrimitive.Root
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
          {...props}
        >
          <TooltipPrimitive.Trigger asChild>
            {children}
          </TooltipPrimitive.Trigger>
          <TooltipPrimitive.Portal>
            <TooltipPrimitive.Content
              side={side}
              align={align}
              sideOffset={sideOffset}
              alignOffset={alignOffset}
              className={clsx(
                'relative z-50',
                'rounded-lg',
                'font-medium',
                'animate-zoom-in',
                'data-[state=delayed-open]:animate-in',
                'data-[state=closed]:animate-out',
                'data-[side=top]:slide-in-from-bottom-2',
                'data-[side=right]:slide-in-from-left-2',
                'data-[side=bottom]:slide-in-from-top-2',
                'data-[side=left]:slide-in-from-right-2',
                sizeStyles[size],
                variantStyles[variant],
                className
              )}
            >
              {content}
              {arrow && (
                <TooltipPrimitive.Arrow
                  className={clsx(
                    'fill-current',
                    variantStyles[variant].replace('bg-', '').replace('text-', '').replace('border-', '').replace('shadow-', '')
                  )}
                  width={arrowSize}
                  height={arrowSize}
                />
              )}
            </TooltipPrimitive.Content>
          </TooltipPrimitive.Portal>
        </TooltipPrimitive.Root>
      </TooltipPrimitive.Provider>
    );
  }
);

Tooltip.displayName = 'Tooltip';

export const TooltipTrigger = forwardRef<HTMLButtonElement, TooltipTriggerProps>(
  ({ children, className = '', ...props }, ref) => {
    return (
      <TooltipPrimitive.Trigger
        ref={ref}
        asChild
        className={clsx('inline-flex', className)}
        {...props}
      >
        {children}
      </TooltipPrimitive.Trigger>
    );
  }
);

TooltipTrigger.displayName = 'Tooltip.Trigger';

export const TooltipContent = forwardRef<HTMLDivElement, TooltipContentProps>(
  (
    {
      side = 'top',
      align = 'center',
      sideOffset = 8,
      alignOffset = 0,
      variant = 'default',
      size = 'md',
      arrow = true,
      arrowSize = 6,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    return (
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          ref={ref}
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          className={clsx(
            'relative z-50',
            'rounded-lg',
            'font-medium',
            'animate-zoom-in',
            'data-[state=delayed-open]:animate-in',
            'data-[state=closed]:animate-out',
            'data-[side=top]:slide-in-from-bottom-2',
            'data-[side=right]:slide-in-from-left-2',
            'data-[side=bottom]:slide-in-from-top-2',
            'data-[side=left]:slide-in-from-right-2',
            sizeStyles[size],
            variantStyles[variant],
            className
          )}
          {...props}
        >
          {children}
          {arrow && (
            <TooltipPrimitive.Arrow
              className={clsx('fill-current')}
              width={arrowSize}
              height={arrowSize}
            />
          )}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    );
  }
);

TooltipContent.displayName = 'Tooltip.Content';

export const TooltipArrow = TooltipPrimitive.Arrow;
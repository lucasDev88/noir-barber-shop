import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import * as SeparatorPrimitive from '@radix-ui/react-separator';
import { clsx } from 'clsx';

export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
  variant?: 'default' | 'dashed' | 'dotted' | 'gradient' | 'glow';
  length?: 'full' | 'half' | 'quarter' | 'auto';
  align?: 'start' | 'center' | 'end';
  className?: string;
}

export interface SeparatorRootProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
}

const baseStyles = 'shrink-0 bg-white/10';

const orientationStyles: Record<NonNullable<SeparatorProps['orientation']>, string> = {
  horizontal: 'h-px w-full',
  vertical: 'w-px h-full',
};

const variantStyles: Record<NonNullable<SeparatorProps['variant']>, string> = {
  default: 'bg-white/10',
  dashed: 'bg-transparent border-t border-white/10 border-dashed',
  dotted: 'bg-transparent border-t border-white/10 border-dotted',
  gradient: 'bg-gradient-to-r from-transparent via-accent-400/50 to-transparent',
  glow: 'bg-gradient-to-r from-transparent via-accent-400 to-transparent shadow-[0_0_8px_rgba(245,158,11,0.5)]',
};

const lengthStyles: Record<NonNullable<SeparatorProps['length']>, string> = {
  full: 'w-full',
  half: 'w-1/2',
  quarter: 'w-1/4',
  auto: 'w-auto',
};

const alignStyles: Record<NonNullable<SeparatorProps['align']>, string> = {
  start: 'self-start',
  center: 'self-center mx-auto',
  end: 'self-end',
};

export const Separator = forwardRef<HTMLDivElement, SeparatorProps>(
  (
    {
      orientation = 'horizontal',
      decorative = true,
      variant = 'default',
      length = 'full',
      align = 'center',
      className = '',
      ...props
    },
    ref
  ) => {
    const ariaProps = decorative ? { 'aria-hidden': true } : { role: 'separator' };

    const styles = clsx(
      baseStyles,
      orientationStyles[orientation],
      variantStyles[variant],
      orientation === 'horizontal' && lengthStyles[length],
      orientation === 'horizontal' && alignStyles[align],
      className
    );

    if (orientation === 'vertical') {
      return (
        <SeparatorPrimitive.Root
          ref={ref}
          orientation="vertical"
          decorative={decorative}
          className={clsx(styles, 'h-full')}
          {...ariaProps}
          {...props}
        />
      );
    }

    return (
      <SeparatorPrimitive.Root
        ref={ref}
        orientation="horizontal"
        decorative={decorative}
        className={styles}
        {...ariaProps}
        {...props}
      />
    );
  }
);

Separator.displayName = 'Separator';

export const SeparatorRoot = forwardRef<HTMLDivElement, SeparatorRootProps>(
  (
    {
      orientation = 'horizontal',
      decorative = true,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    return (
      <SeparatorPrimitive.Root
        ref={ref}
        orientation={orientation}
        decorative={decorative}
        className={clsx('relative flex items-center', className)}
        {...props}
      >
        {children}
      </SeparatorPrimitive.Root>
    );
  }
);

SeparatorRoot.displayName = 'Separator.Root';
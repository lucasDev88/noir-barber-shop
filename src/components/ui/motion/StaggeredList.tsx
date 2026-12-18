'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { Variants } from 'framer-motion';
import { forwardRef } from 'react';
import { useReducedMotion } from '@/lib/animations/hooks';

interface StaggeredListContainerProps {
  children: ReactNode;
  staggerChildren?: number;
  delayChildren?: number;
  className?: string;
}

const EASING = [0.25, 0.46, 0.45, 0.94] as const;

const REDUCED_CONTAINER_VARIANTS: Variants = {
  animate: {
    transition: {
      staggerChildren: 0,
      delayChildren: 0,
    },
  },
};

export const StaggeredListContainer = forwardRef<HTMLDivElement, StaggeredListContainerProps>(
  ({ children, staggerChildren = 0.08, delayChildren = 0.1, className = '' }, ref) => {
    const prefersReducedMotion = useReducedMotion();

    const containerVariants = prefersReducedMotion
      ? REDUCED_CONTAINER_VARIANTS
      : {
          animate: {
            transition: {
              staggerChildren,
              delayChildren,
            },
          },
        };

    return (
      <motion.div
        ref={ref}
        variants={containerVariants}
        initial="initial"
        animate="animate"
        className={className}
      >
        {children}
      </motion.div>
    );
  }
);

StaggeredListContainer.displayName = 'StaggeredListContainer';

interface StaggeredListItemProps {
  children: ReactNode;
  variant?: 'default' | 'scale' | 'slideLeft' | 'slideRight' | 'fade';
  index?: number;
  customDelay?: number;
  className?: string;
}

const REDUCED_ITEM_VARIANTS: Variants = {
  initial: { opacity: 1 },
  animate: { opacity: 1 },
};

function getItemVariants(variant: StaggeredListItemProps['variant']): Variants {
  const baseTransition = { duration: 0.4, ease: EASING };

  switch (variant) {
    case 'scale':
      return {
        initial: { opacity: 0, scale: 0.9 },
        animate: { opacity: 1, scale: 1, transition: baseTransition },
      };
    case 'slideLeft':
      return {
        initial: { opacity: 0, x: -30 },
        animate: { opacity: 1, x: 0, transition: baseTransition },
      };
    case 'slideRight':
      return {
        initial: { opacity: 0, x: 30 },
        animate: { opacity: 1, x: 0, transition: baseTransition },
      };
    case 'fade':
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.3, ease: EASING } },
      };
    case 'default':
    default:
      return {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0, transition: baseTransition },
      };
  }
}

export const StaggeredListItem = forwardRef<HTMLDivElement, StaggeredListItemProps>(
  ({ children, variant = 'default', index = 0, customDelay = 0, className = '' }, ref) => {
    const prefersReducedMotion = useReducedMotion();

    const itemVariants = prefersReducedMotion ? REDUCED_ITEM_VARIANTS : getItemVariants(variant);
    const transitionDelay = prefersReducedMotion ? '0s' : `${customDelay + index * 0.08}s`;

    return (
      <motion.div
        ref={ref}
        variants={itemVariants}
        initial="initial"
        animate="animate"
        style={{ transitionDelay }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }
);

StaggeredListItem.displayName = 'StaggeredListItem';

interface StaggeredListProps {
  children: ReactNode;
  staggerChildren?: number;
  delayChildren?: number;
  itemVariant?: StaggeredListItemProps['variant'];
  className?: string;
  itemClassName?: string;
  as?: 'ul' | 'ol' | 'div';
}

export function StaggeredList({
  children,
  staggerChildren: _staggerChildren = 0.08,
  delayChildren = 0.1,
  itemVariant = 'default',
  className = '',
  itemClassName = '',
  as: Component = 'div',
}: StaggeredListProps) {
  const childrenArray = Array.isArray(children) ? children : [children];

  return (
    <Component className={className}>
      {childrenArray.map((child, index) => (
        <StaggeredListItem
          key={typeof child === 'object' && child !== null && 'key' in child ? (child as any).key : index}
          index={index}
          variant={itemVariant}
          customDelay={delayChildren}
          className={itemClassName}
        >
          {child}
        </StaggeredListItem>
      ))}
    </Component>
  );
}

export default { Container: StaggeredListContainer, Item: StaggeredListItem, List: StaggeredList };
'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { Variants } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useInView, useReducedMotion } from '@/lib/animations/hooks';

export type ScrollRevealDirection = 'up' | 'down' | 'left' | 'right' | 'scale' | 'none';

interface ScrollRevealProps {
  children: ReactNode;
  direction?: ScrollRevealDirection;
  delay?: number;
  duration?: number;
  distance?: number;
  once?: boolean;
  className?: string;
}

const EASING = [0.25, 0.46, 0.45, 0.94] as const;

const REDUCED_VARIANTS: Variants = {
  initial: {},
  animate: { opacity: 1 },
};

function getVariants(direction: ScrollRevealDirection, duration: number, delay: number, distance: number): Variants {
  const baseTransition = { duration, delay, ease: EASING };

  switch (direction) {
    case 'up':
      return {
        initial: { opacity: 0, y: distance },
        animate: { opacity: 1, y: 0, transition: baseTransition },
      };
    case 'down':
      return {
        initial: { opacity: 0, y: -distance },
        animate: { opacity: 1, y: 0, transition: baseTransition },
      };
    case 'left':
      return {
        initial: { opacity: 0, x: distance },
        animate: { opacity: 1, x: 0, transition: baseTransition },
      };
    case 'right':
      return {
        initial: { opacity: 0, x: -distance },
        animate: { opacity: 1, x: 0, transition: baseTransition },
      };
    case 'scale':
      return {
        initial: { opacity: 0, scale: 0.9 },
        animate: { opacity: 1, scale: 1, transition: baseTransition },
      };
    case 'none':
    default:
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration, delay, ease: EASING } },
      };
  }
}

export function ScrollReveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.6,
  distance = 40,
  once = true,
  className = '',
}: ScrollRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const [ref, isInView] = useInView({ threshold: 0.1, rootMargin: '-100px' });
  const [hasBeenInView, setHasBeenInView] = useState(false);

  // Track if element has ever been in view (for once=true behavior)
  useEffect(() => {
    if (isInView && !hasBeenInView) {
      setHasBeenInView(true);
    }
  }, [isInView, hasBeenInView]);

  const shouldAnimate = prefersReducedMotion || isInView || (once && hasBeenInView);
  const variants = prefersReducedMotion ? REDUCED_VARIANTS : getVariants(direction, duration, delay, distance);

  return (
    <motion.div
      ref={ref}
      variants={variants}
      initial="initial"
      animate={shouldAnimate ? 'animate' : 'initial'}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ScrollRevealGroupProps {
  children: ReactNode;
  staggerChildren?: number;
  delayChildren?: number;
  className?: string;
}

export function ScrollRevealGroup({
  children,
  staggerChildren = 0.08,
  delayChildren = 0.1,
  className = '',
}: ScrollRevealGroupProps) {
  const prefersReducedMotion = useReducedMotion();
  const childrenArray = Array.isArray(children) ? children : [children];

  return (
    <div className={className}>
      {childrenArray.map((child, index) => (
        <ScrollReveal
          key={typeof child === 'object' && child !== null && 'key' in child ? (child as any).key : index}
          delay={prefersReducedMotion ? 0 : delayChildren + index * staggerChildren}
        >
          {child}
        </ScrollReveal>
      ))}
    </div>
  );
}

export default ScrollReveal;
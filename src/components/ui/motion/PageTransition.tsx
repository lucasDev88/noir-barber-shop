'use client';

import { motion, AnimatePresence } from 'framer-motion';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

export type PageTransitionType = 'fade' | 'slide' | 'scale' | 'slideUp' | 'slideDown';

interface PageTransitionProps {
  children: ReactNode;
  transition?: PageTransitionType;
  className?: string;
}

const transitionVariants: Record<PageTransitionType, { initial: any; animate: any; exit: any }> = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
    exit: { opacity: 0, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
  },
  slide: {
    initial: { opacity: 0, x: -50 },
    animate: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
    exit: { opacity: 0, x: 50, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
  },
  scale: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
  },
  slideUp: {
    initial: { opacity: 0, y: 50 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
    exit: { opacity: 0, y: -50, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
  },
  slideDown: {
    initial: { opacity: 0, y: -50 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
    exit: { opacity: 0, y: 50, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
  },
};

export function PageTransition({ children, transition = 'fade', className = '' }: PageTransitionProps) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        variants={transitionVariants[transition]}
        initial="initial"
        animate="animate"
        exit="exit"
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export interface PageTransitionWrapperProps {
  children: ReactNode;
  transition?: PageTransitionType;
}

export function PageTransitionWrapper({ children, transition = 'fade' }: PageTransitionWrapperProps) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <PageTransition transition={transition}>
        {children}
      </PageTransition>
    </AnimatePresence>
  );
}

export default PageTransition;
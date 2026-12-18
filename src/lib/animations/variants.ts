import type { Variants } from 'framer-motion';

/**
 * Page-level transition variants
 * Used for route transitions with AnimatePresence
 */
export const pageTransitions = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
} satisfies Variants;

/**
 * Container variant for staggering child animations
 */
export const staggerContainer = {
  animate: {
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
} satisfies Variants;

/**
 * Individual item variant for staggered lists
 */
export const staggerItem = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
} satisfies Variants;

/**
 * Card entrance animation - subtle lift and fade
 */
export const cardEntrance = {
  initial: { opacity: 0, y: 30, scale: 0.95 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, y: -20, scale: 0.95, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
} satisfies Variants;

/**
 * Scroll reveal variants for IntersectionObserver-based animations
 */
export const scrollReveal = {
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] } },
} satisfies Variants;

export const scrollRevealLeft = {
  initial: { opacity: 0, x: -40 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] } },
} satisfies Variants;

export const scrollRevealRight = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] } },
} satisfies Variants;

export const scrollRevealScale = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
} satisfies Variants;

/**
 * Micro-interaction variants for buttons, cards, inputs
 */
export const hoverScale = {
  scale: 1.02,
  transition: { duration: 0.2, ease: 'easeOut' },
};

export const hoverLift = {
  y: -4,
  boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(245, 158, 11, 0.2)',
  transition: { duration: 0.3, ease: 'easeOut' },
};

export const tapScale = {
  scale: 0.98,
  transition: { duration: 0.1, ease: 'easeIn' },
};

export const focusRing = {
  boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.4)',
  transition: { duration: 0.2 },
};

/**
 * Icon animation variants
 */
export const iconSpin = {
  rotate: 360,
  transition: { duration: 1, ease: 'linear', repeat: Infinity },
};

export const iconPulse = {
  scale: [1, 1.1, 1],
  transition: { duration: 2, ease: 'easeInOut', repeat: Infinity },
};

export const iconBounce = {
  y: [0, -10, 0],
  transition: { duration: 0.6, ease: 'easeOut', repeat: Infinity },
};

export const iconHoverSpin = {
  rotate: 180,
  transition: { duration: 0.3, ease: 'easeOut' },
};

/**
 * Modal/Dialog animation variants
 */
export const modalOverlay = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
} satisfies Variants;

export const modalContent = {
  initial: { opacity: 0, scale: 0.95, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] } },
} satisfies Variants;

/**
 * Drawer/Sheet animation variants
 */
export const drawerContent = {
  initial: { x: '100%' },
  animate: { x: 0, transition: { type: 'spring', damping: 25, stiffness: 300 } },
  exit: { x: '100%', transition: { type: 'spring', damping: 25, stiffness: 300 } },
} satisfies Variants;

export const drawerOverlay = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
} satisfies Variants;

/**
 * Toast/Notification animation variants
 */
export const toastEnter = {
  initial: { opacity: 0, x: 300, scale: 0.9 },
  animate: { opacity: 1, x: 0, scale: 1, transition: { type: 'spring', damping: 30, stiffness: 400 } },
  exit: { opacity: 0, x: 300, scale: 0.9, transition: { type: 'spring', damping: 30, stiffness: 400 } },
} satisfies Variants;

/**
 * Accordion animation variants
 */
export const accordionItem = {
  open: { height: 'auto', opacity: 1, transition: { duration: 0.3, ease: 'easeInOut' } },
  closed: { height: 0, opacity: 0, transition: { duration: 0.3, ease: 'easeInOut' } },
} satisfies Variants;

/**
 * Tabs indicator animation
 */
export const tabsIndicator = {
  initial: { scaleX: 0 },
  animate: { scaleX: 1, transition: { type: 'spring', damping: 25, stiffness: 300 } },
  exit: { scaleX: 0, transition: { type: 'spring', damping: 25, stiffness: 300 } },
};

/**
 * Skeleton loading animation
 */
export const skeletonPulse = {
  initial: { opacity: 0.4 },
  animate: { opacity: 1, transition: { duration: 1.5, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' } },
} satisfies Variants;

/**
 * Shimmer effect for loading states
 */
export const shimmer = {
  initial: { backgroundPosition: '-200% 0' },
  animate: { backgroundPosition: '200% 0', transition: { duration: 1.5, ease: 'linear', repeat: Infinity } },
};

/**
 * Floating animation for background elements
 */
export const float = (delay = 0, duration = 6) => ({
  initial: { y: 0 },
  animate: {
    y: [-20, 20, -20],
    transition: {
      duration,
      ease: 'easeInOut',
      repeat: Infinity,
      delay,
    },
  },
});

/**
 * Gradient text animation
 */
export const gradientShift = {
  initial: { backgroundPosition: '0% 50%' },
  animate: { backgroundPosition: '100% 50%', transition: { duration: 8, ease: 'linear', repeat: Infinity } },
};

/**
 * Typewriter effect variants
 */
export const typewriter = (delay = 0) => ({
  initial: { width: '0%' },
  animate: { width: '100%', transition: { duration: 1.5, ease: 'easeInOut', delay } },
});

/**
 * Text reveal by character/word
 */
export const textReveal = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
} satisfies Variants;

export const textRevealContainer = {
  animate: {
    transition: { staggerChildren: 0.03, delayChildren: 0.1 },
  },
} satisfies Variants;

/**
 * Carousel/slider animation variants
 */
export const slideTransition = {
  initial: { x: '100%', opacity: 0 },
  animate: { x: 0, opacity: 1, transition: { type: 'spring', damping: 25, stiffness: 300 } },
  exit: { x: '-100%', opacity: 0, transition: { type: 'spring', damping: 25, stiffness: 300 } },
} satisfies Variants;

/**
 * Progress bar animation
 */
export const progressBar = (value: number) => ({
  initial: { width: '0%' },
  animate: { width: `${value}%`, transition: { duration: 1, ease: 'easeOut' } },
});

/**
 * Badge/status animation
 */
export const badgePulse = {
  scale: [1, 1.05, 1],
  boxShadow: [
    '0 0 0 0 rgba(245, 158, 11, 0.4)',
    '0 0 0 8px rgba(245, 158, 11, 0)',
    '0 0 0 0 rgba(245, 158, 11, 0.4)',
  ],
  transition: { duration: 2, repeat: Infinity },
};

/**
 * Reduced motion variants - minimal animations for accessibility
 */
export const reducedMotionVariants = {
  pageTransitions: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.1 } },
    exit: { opacity: 0, transition: { duration: 0.1 } },
  },
  staggerContainer: {
    animate: { transition: { staggerChildren: 0 } },
  },
  staggerItem: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.1 } },
  },
  hoverScale: { scale: 1 },
  tapScale: { scale: 1 },
  hoverLift: { y: 0 },
  modalContent: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.1 } },
    exit: { opacity: 0, transition: { duration: 0.1 } },
  },
  toastEnter: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.1 } },
    exit: { opacity: 0, transition: { duration: 0.1 } },
  },
};

/**
 * Utility function to get appropriate variants based on reduced motion preference
 */
export function getVariants(
  normalVariants: Variants | Record<string, unknown>,
  reducedVariants: Variants | Record<string, unknown>,
  prefersReducedMotion: boolean
): Variants | Record<string, unknown> {
  return prefersReducedMotion ? reducedVariants : normalVariants;
}
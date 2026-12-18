import { useEffect, useState, useCallback, useRef } from 'react';

/**
 * Hook to detect user's reduced motion preference
 * Respects OS-level accessibility settings
 */
export function useReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return prefersReducedMotion;
}

/**
 * Hook to track scroll progress (0 to 1)
 * Useful for scroll-linked animations and parallax effects
 */
export function useScrollProgress(): number {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const updateScrollProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? scrollTop / docHeight : 0;
      setScrollProgress(Math.min(Math.max(progress, 0), 1));
    };

    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollProgress);
  }, []);

  return scrollProgress;
}

/**
 * Hook to track element visibility in viewport
 * Returns IntersectionObserver entry for scroll-triggered animations
 */
export function useInView(
  options: IntersectionObserverInit = { threshold: 0.1, rootMargin: '0px' }
): [(node: HTMLElement | null) => void, boolean] {
  const [isInView, setIsInView] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const setRef = useCallback((node: HTMLElement | null) => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    if (node) {
      const observer = new IntersectionObserver(([entry]) => {
        setIsInView(entry.isIntersecting);
      }, options);
      observer.observe(node);
      observerRef.current = observer;
    }
  }, [options]);

  useEffect(() => {
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  return [setRef, isInView];
}

/**
 * Hook for scroll-linked animation progress (0 to 1)
 * Tracks how far an element has scrolled through the viewport
 */
export function useElementScrollProgress(
  elementRef: React.RefObject<HTMLElement | null>,
  options: { offsetStart?: number; offsetEnd?: number } = {}
): number {
  const [progress, setProgress] = useState(0);
  const { offsetStart = 0, offsetEnd = 0 } = options;

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const updateProgress = () => {
      const rect = element.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const elementHeight = rect.height;

      const start = rect.top - viewportHeight + offsetStart;
      const total = elementHeight + viewportHeight - offsetStart - offsetEnd;

      const currentProgress = Math.min(Math.max(-start / total, 0), 1);
      setProgress(currentProgress);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [elementRef, offsetStart, offsetEnd]);

  return progress;
}

/**
 * Hook for parallax scroll effect
 * Returns transform values for parallax movement
 */
export function useParallax(speed: number = 0.5): { transform: string } {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const updateOffset = () => {
      setOffset(window.scrollY * speed);
    };

    updateOffset();
    window.addEventListener('scroll', updateOffset, { passive: true });
    return () => window.removeEventListener('scroll', updateOffset);
  }, [speed]);

  return { transform: `translateY(${offset}px)` };
}

/**
 * Hook to track mouse position for cursor-following effects
 */
export function useMousePosition(): { x: number; y: number } {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      setPosition({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return position;
}

/**
 * Hook for spring-based animations using react-spring concepts
 * Provides a simple API for physics-based animations
 */
export function useSpring<T extends Record<string, number>>(
  initialValues: T
): [T, (values: Partial<T>) => void] {
  const [values, setValues] = useState<T>(initialValues);
  const [targetValues, setTargetValues] = useState<T>(initialValues);

  useEffect(() => {
    let frameId: number;
    let currentValues = { ...values };

    const animate = () => {
      let hasChanged = false;
      const newValues = { ...currentValues };

      (Object.keys(currentValues) as Array<keyof T>).forEach((key) => {
        const current = currentValues[key];
        const target = targetValues[key];
        const velocity = (target - current) / 10; // Simplified spring

        if (Math.abs(velocity) > 0.01 || Math.abs(target - current) > 0.01) {
          newValues[key] = current + velocity as T[keyof T];
          hasChanged = true;
        } else {
          newValues[key] = target;
        }
      });

      currentValues = newValues;
      setValues({ ...currentValues });

      if (hasChanged) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [targetValues]);

  const setSpring = useCallback((newValues: Partial<T>) => {
    setTargetValues((prev) => ({ ...prev, ...newValues }));
  }, []);

  return [values, setSpring];
}

/**
 * Hook for managing animation queue/sequence
 * Useful for orchestrating complex multi-step animations
 */
export function useAnimationQueue() {
  const [queue, setQueue] = useState<Array<() => Promise<void>>>([]);
  const [isPlaying, setIsPlaying] = useState(false);

  const add = useCallback((animation: () => Promise<void>) => {
    setQueue((prev) => [...prev, animation]);
  }, []);

  const play = useCallback(async () => {
    if (isPlaying || queue.length === 0) return;
    setIsPlaying(true);

    for (const animation of queue) {
      await animation();
    }

    setQueue([]);
    setIsPlaying(false);
  }, [queue, isPlaying]);

  const clear = useCallback(() => {
    setQueue([]);
    setIsPlaying(false);
  }, []);

  return { queue, isPlaying, add, play, clear };
}

/**
 * Hook for staggered animation delays
 * Generates delay values for staggered children
 */
export function useStaggerDelay(
  index: number,
  baseDelay: number = 0.1,
  staggerAmount: number = 0.08
): number {
  return baseDelay + index * staggerAmount;
}

/**
 * Hook to detect if user prefers high contrast
 */
export function useHighContrast(): boolean {
  const [prefersHighContrast, setPrefersHighContrast] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-contrast: high)');
    setPrefersHighContrast(mediaQuery.matches);

    const handler = (event: MediaQueryListEvent) => {
      setPrefersHighContrast(event.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return prefersHighContrast;
}

/**
 * Hook to detect color scheme preference
 */
export function useColorScheme(): 'light' | 'dark' | 'system' {
  const [scheme, setScheme] = useState<'light' | 'dark' | 'system'>('system');

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const isDark = mediaQuery.matches;

    // Check localStorage for user preference
    const stored = localStorage.getItem('color-scheme') as 'light' | 'dark' | 'system' | null;
    if (stored) {
      setScheme(stored);
    } else {
      setScheme(isDark ? 'dark' : 'light');
    }

    const handler = (event: MediaQueryListEvent) => {
      const stored = localStorage.getItem('color-scheme');
      if (!stored) {
        setScheme(event.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return scheme;
}
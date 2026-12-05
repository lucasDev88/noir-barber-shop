import { forwardRef, useState, useRef, useEffect } from 'react';
import type { HTMLAttributes, MouseEvent as ReactMouseEvent } from 'react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glassmorphism' | 'glass-border' | 'glass-glow';
  shadow?: 'light' | 'medium' | 'heavy';
  hover3d?: boolean;
  hoverGlow?: boolean;
  animatedBorder?: boolean;
  children: React.ReactNode;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({
    children,
    className,
    variant = 'default',
    shadow = 'medium',
    hover3d = false,
    hoverGlow = false,
    animatedBorder = false,
    onMouseMove,
    onMouseLeave,
    onMouseEnter,
    style,
    ...props
  }, ref) => {
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const cardRef = useRef<HTMLDivElement>(null);
    const reduceMotion = useRef(false);

    // Check for reduced motion preference
    useEffect(() => {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      reduceMotion.current = mediaQuery.matches;
      const handler = (e: MediaQueryListEvent) => { reduceMotion.current = e.matches; };
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }, []);

    const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
      if (reduceMotion.current || !hover3d) return;
      const rect = cardRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateY = ((x - centerX) / centerX) * 8; // Max 8 degrees
      const rotateX = ((centerY - y) / centerY) * 8; // Max 8 degrees

      setTilt({ x: rotateX, y: rotateY });
      onMouseMove?.(e);
    };

    const handleMouseLeave = (e: ReactMouseEvent<HTMLDivElement>) => {
      if (reduceMotion.current || !hover3d) return;
      setTilt({ x: 0, y: 0 });
      onMouseLeave?.(e);
    };

    const handleMouseEnter = (e: ReactMouseEvent<HTMLDivElement>) => {
      onMouseEnter?.(e);
    };

    const baseStyles = 'rounded-xl p-6';

    const variantStyles = {
      default: 'bg-barber-900',
      glassmorphism: 'glassmorphism',
      'glass-border': 'glassmorphism border-gradient-animated',
      'glass-glow': 'glassmorphism glass-glow-hover',
    };

    const shadowStyles = {
      light: 'shadow-glass-light',
      medium: 'shadow-glass-medium',
      heavy: 'shadow-glass-heavy',
    };

    const transformStyle = hover3d && !reduceMotion.current
      ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(${hover3d && (tilt.x || tilt.y) ? '-8px' : '0'})`
      : undefined;

    // Extract only valid HTML div props to avoid conflicts with motion props
    const {
      onAnimationStart,
      onAnimationEnd,
      onAnimationIteration,
      onDragStart,
      onDrag,
      onDragEnd,
      onDragEnter,
      onDragLeave,
      onDragOver,
      onDrop,
      ...htmlProps
    } = props;

    return (
      <motion.div
        ref={(el) => {
          cardRef.current = el;
          if (ref) {
            if (typeof ref === 'function') ref(el);
            else ref.current = el;
          }
        }}
        className={clsx(
          baseStyles,
          variantStyles[variant],
          shadowStyles[shadow],
          hover3d && 'card-3d transform-gpu transition-transform duration-500 ease-out',
          hoverGlow && 'glass-glow-hover',
          animatedBorder && 'border-gradient-animated',
          className
        )}
        style={{
          ...style,
          transform: transformStyle,
          willChange: hover3d ? 'transform, box-shadow' : undefined,
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleMouseEnter}
        {...htmlProps}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';
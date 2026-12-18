'use client';

import { motion } from 'framer-motion';
import type { ReactNode, ElementType } from 'react';
import { useState, useEffect } from 'react';
import { useReducedMotion } from '@/lib/animations/hooks';

export type SplitType = 'chars' | 'words' | 'lines';

interface TextRevealProps {
  children: ReactNode;
  as?: ElementType;
  split?: SplitType;
  staggerChildren?: number;
  delayChildren?: number;
  className?: string;
  classNameChild?: string;
}

const EASING = [0.25, 0.46, 0.45, 0.94] as const;

export function TextReveal({
  children,
  as: Component = 'div',
  split = 'words',
  staggerChildren = 0.05,
  delayChildren = 0,
  className = '',
  classNameChild = '',
}: TextRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const text = typeof children === 'string' ? children : String(children);

  const splitText = (text: string): { text: string; isSpace: boolean }[] => {
    switch (split) {
      case 'chars':
        return text.split('').map(char => ({ text: char, isSpace: char === ' ' }));
      case 'words':
        // Split preserving whitespace as separate items
        const parts = text.split(/(\s+)/);
        return parts
          .filter(Boolean)
          .map(part => ({ text: part, isSpace: /^\s+$/.test(part) }));
      case 'lines':
        return text.split('\n').map(line => ({ text: line, isSpace: false }));
      default:
        return [{ text, isSpace: false }];
    }
  };

  const items = splitText(text);

  if (prefersReducedMotion || items.length === 1) {
    return <Component className={className}>{text}</Component>;
  }

  const containerVariants = {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        staggerChildren,
        delayChildren,
      },
    },
  };

  const itemVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASING } },
  };

  return (
    <motion.div
      className={className}
      variants={containerVariants}
      initial="initial"
      animate="animate"
      style={{ whiteSpace: split === 'words' ? 'pre-wrap' : undefined }}
    >
      {items.map((item, index) => (
        <motion.span
          key={index}
          variants={itemVariants}
          initial="initial"
          animate="animate"
          style={{
            display: split === 'chars' ? 'inline' : item.isSpace ? 'inline' : 'inline-block',
            whiteSpace: item.isSpace ? 'pre' : undefined,
            transitionDelay: `${delayChildren + index * staggerChildren}s`,
          }}
          className={classNameChild}
        >
          {item.text}
        </motion.span>
      ))}
    </motion.div>
  );
}

interface TextRevealLineProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function TextRevealLine({ children, delay = 0, className = '' }: TextRevealLineProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const variants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4, delay, ease: EASING } },
  };

  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface TypewriterProps {
  text: string;
  speed?: number;
  className?: string;
  onComplete?: () => void;
}

export function Typewriter({ text, speed = 50, className = '', onComplete }: TypewriterProps) {
  const [displayText, setDisplayText] = useState('');
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayText(text);
      onComplete?.();
      return;
    }

    let currentIndex = 0;
    const interval = setInterval(() => {
      currentIndex += 1;
      setDisplayText(text.slice(0, currentIndex));
      if (currentIndex >= text.length) {
        clearInterval(interval);
        onComplete?.();
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed, prefersReducedMotion, onComplete]);

  return <span className={className}>{displayText}</span>;
}

interface ScrambleTextProps {
  text: string;
  duration?: number;
  className?: string;
  chars?: string;
}

export function ScrambleText({ text, duration = 1000, className = '', chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789' }: ScrambleTextProps) {
  const [displayText, setDisplayText] = useState(text);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;

    let frame = 0;
    const totalFrames = Math.ceil(duration / 50);

    const animate = () => {
      frame++;
      const progress = Math.min(frame / totalFrames, 1);
      const numCharsToShow = Math.floor(text.length * progress);
      const scrambled = text
        .split('')
        .map((char, i) => {
          if (i < numCharsToShow) return char;
          return chars[Math.floor(Math.random() * chars.length)];
        })
        .join('');
      setDisplayText(scrambled);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    animate();
  }, [text, duration, prefersReducedMotion, chars]);

  return <span className={className}>{displayText}</span>;
}

interface SplitTextProps {
  children: ReactNode;
  split?: SplitType;
  className?: string;
}

export function SplitText({ children, split = 'words', className = '' }: SplitTextProps) {
  const text = typeof children === 'string' ? children : String(children);

  const splitText = (text: string): string[] => {
    switch (split) {
      case 'chars':
        return text.split('');
      case 'words':
        return text.split(/(\s+)/).filter(Boolean);
      case 'lines':
        return text.split('\n');
      default:
        return [text];
    }
  };

  const items = splitText(text);

  return (
    <div className={className}>
      {items.map((item, index) => (
        <span key={index} style={{ display: split === 'chars' ? 'inline' : 'inline-block' }}>
          {item}
        </span>
      ))}
    </div>
  );
}

export default TextReveal;
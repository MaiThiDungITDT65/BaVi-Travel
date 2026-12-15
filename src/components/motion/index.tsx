import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

export const CINEMATIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/**
 * Shared passive scroll listener registry (single window scroll subscription
 * regardless of how many Reveal blocks are mounted).
 */
const scrollSubscribers = new Set<() => void>();
let scrollListenerAttached = false;

function handleSharedScroll() {
  scrollSubscribers.forEach((fn) => fn());
}

function subscribeSharedScroll(cb: () => void): () => void {
  scrollSubscribers.add(cb);
  if (!scrollListenerAttached) {
    window.addEventListener('scroll', handleSharedScroll, { passive: true });
    scrollListenerAttached = true;
  }
  return () => {
    scrollSubscribers.delete(cb);
    if (scrollSubscribers.size === 0 && scrollListenerAttached) {
      window.removeEventListener('scroll', handleSharedScroll);
      scrollListenerAttached = false;
    }
  };
}

/**
 * Reliable reveal hook: marks an element visible as soon as it enters OR is
 * already above the viewport, so fast scrolling / anchor jumps / full-page
 * captures never leave sections stuck at opacity: 0.
 */
function useSafeInView(ref: React.RefObject<HTMLDivElement | null>, disabled: boolean): boolean {
  const [visible, setVisible] = useState(disabled);

  useEffect(() => {
    if (disabled || visible) return;
    const el = ref.current;
    if (!el) return;

    const checkPosition = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 80) {
        setVisible(true);
        return true;
      }
      return false;
    };

    if (checkPosition()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries.some(
            (entry) => entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight,
          )
        ) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '80px 0px', threshold: 0 },
    );

    observer.observe(el);
    const unsubscribeScroll = subscribeSharedScroll(() => {
      if (checkPosition()) {
        observer.disconnect();
        unsubscribeScroll();
      }
    });

    return () => {
      observer.disconnect();
      unsubscribeScroll();
    };
  }, [ref, disabled, visible]);

  return disabled || visible;
}

export interface RevealProps {
  children: ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  delay?: number;
  duration?: number;
  distance?: number;
  className?: string;
}

export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.65,
  distance = 18,
  className,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const isVisible = useSafeInView(ref, prefersReduced);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const initialOffset =
    direction === 'up'
      ? { y: distance, x: 0 }
      : direction === 'down'
        ? { y: -distance, x: 0 }
        : direction === 'left'
          ? { x: distance, y: 0 }
          : direction === 'right'
            ? { x: -distance, y: 0 }
            : { x: 0, y: 0 };

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, ...initialOffset }}
      animate={isVisible ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, ...initialOffset }}
      transition={{ duration, delay, ease: CINEMATIC_EASE }}
    >
      {children}
    </motion.div>
  );
}

export interface TextRevealProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}

export function TextReveal({
  children,
  delay = 0,
  duration = 0.72,
  className,
}: TextRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const isVisible = useSafeInView(ref, prefersReduced);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className} style={{ overflow: 'hidden' }}>
      <motion.div
        initial={{ y: '100%', opacity: 0.01 }}
        animate={isVisible ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0.01 }}
        transition={{ duration, delay, ease: CINEMATIC_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export interface StaggerGroupProps {
  children: ReactNode;
  staggerDelay?: number;
  className?: string;
}

export function StaggerGroup({
  children,
  staggerDelay = 0.08,
  className,
}: StaggerGroupProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const isVisible = useSafeInView(ref, prefersReduced);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isVisible ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: staggerDelay },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.58, ease: CINEMATIC_EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export interface ParallaxFrameProps {
  children: ReactNode;
  offset?: number;
  className?: string;
}

export function ParallaxFrame({
  children,
  offset = 22,
  className,
}: ParallaxFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={className} style={{ overflow: 'hidden', position: 'relative' }}>
      <motion.div
        style={{
          y: prefersReduced ? 0 : y,
          height: prefersReduced ? '100%' : 'calc(100% + 44px)',
          marginTop: prefersReduced ? 0 : '-22px',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

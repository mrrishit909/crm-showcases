'use client';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ElementType, type ReactNode } from 'react';

const query = '(prefers-reduced-motion: reduce)';
/** true when the visitor asked for reduced motion; server render assumes "reduce" so content never depends on animation. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => true,
  );
}

/** true once the element has entered the viewport (stays true). With reduced motion it is true immediately. */
export function useInView<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const reduced = usePrefersReducedMotion();
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === 'undefined') return setSeen(true);
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && (setSeen(true), io.disconnect()), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return { ref, inView: seen || reduced };
}

/**
 * Reveal on scroll. Content is rendered and readable regardless; the fade/translate is purely additive and removed for reduced motion.
 * Style it with your own classes via `className`; `data-inview` is set so CSS can do the rest.
 */
export function Reveal({ children, as, className, delayMs = 0, style }: { children: ReactNode; as?: ElementType; className?: string; delayMs?: number; style?: CSSProperties }) {
  const Tag = (as ?? 'div') as ElementType;
  const { ref, inView } = useInView<HTMLElement>();
  const reduced = usePrefersReducedMotion();
  return (
    <Tag
      ref={ref}
      className={className}
      data-reveal=""
      data-inview={inView ? 'true' : 'false'}
      style={{ ...(reduced ? {} : { transitionDelay: `${delayMs}ms` }), ...style }}
    >
      {children}
    </Tag>
  );
}

import { useEffect, useState } from 'react';

/**
 * Scroll-driven top progress hairline.
 * Uses native CSS animation-timeline: scroll() on supporting browsers,
 * with a lightweight rAF-throttled scroll fallback otherwise.
 */
export function ScrollProgressBar() {
  const [fallbackProgress, setFallbackProgress] = useState(0);
  const [needsFallback, setNeedsFallback] = useState(false);

  useEffect(() => {
    const supportsNative =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('animation-timeline', 'scroll()');

    if (supportsNative) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    setNeedsFallback(true);
    let ticking = false;

    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      setFallbackProgress(pct);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-transparent"
    >
      <div
        className="scroll-progress-bar h-full w-full origin-left bg-[var(--accent)] shadow-[0_0_12px_var(--glow)]"
        style={needsFallback ? { transform: `scaleX(${fallbackProgress})` } : undefined}
      />
    </div>
  );
}


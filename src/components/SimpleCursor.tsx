import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

/**
 * Clean solid circle cursor (10px diameter) with smooth spring follow.
 * Switches to a crisp circular `↗` arrow badge on links and project images.
 */
export function SimpleCursor() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [isArrow, setIsArrow] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springX = useSpring(mouseX, { stiffness: 520, damping: 34, mass: 0.35 });
  const springY = useSpring(mouseY, { stiffness: 520, damping: 34, mass: 0.35 });

  useEffect(() => {
    const finePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
    if (!finePointer || prefersReduced) return undefined;

    document.documentElement.dataset.customCursor = 'active';

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target instanceof Element ? e.target : null;
      setIsArrow(Boolean(target?.closest('a, [data-cursor-arrow]')));
    };

    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);
    const onLeave = () => {
      setVisible(false);
      setIsArrow(false);
      setIsPressed(false);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      delete document.documentElement.dataset.customCursor;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [mouseX, mouseY, prefersReduced]);

  if (prefersReduced || !visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: springX,
        y: springY,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        scale: isPressed ? 0.84 : 1,
      }}
      transition={{ duration: 0.12 }}
      className="pointer-events-none fixed top-0 left-0 z-[100] hidden md:block"
    >
      {isArrow ? (
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--bg)]/95 text-[var(--accent)] shadow-lg backdrop-blur-sm">
          <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 17L17 7" />
            <path d="M8 7h9v9" />
          </svg>
        </div>
      ) : (
        <div
          className="h-3 w-3 rounded-full border border-[var(--accent)]/60 shadow-[0_0_8px_var(--glow)]"
          style={{
            background:
              'radial-gradient(circle at 32% 32%, var(--accent) 0%, var(--accent-muted) 58%, var(--bg) 100%)',
          }}
        />
      )}
    </motion.div>
  );
}


import { motion, useReducedMotion } from 'framer-motion';

interface CodeDividerProps {
  className?: string;
}

/**
 * Devsync's signature `</ ————— >` full-width section divider
 * with smooth horizontal line-draw reveal on scroll.
 */
export function CodeDivider({ className = '' }: CodeDividerProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={`flex w-full items-center gap-4 font-mono text-xs font-medium text-[var(--accent)] ${className}`}
    >
      <span className="shrink-0">&lt;/</span>
      <motion.span
        initial={prefersReduced ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'left center' }}
        className="h-px flex-1 bg-[var(--border-strong)]"
      />
      <span className="shrink-0">&gt;</span>
    </div>
  );
}


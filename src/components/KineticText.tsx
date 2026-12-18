import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface KineticTextProps {
  text: string;
  className?: string;
}

/**
 * Devsync-inspired vertical slot-machine rollover text.
 * On hover or parent group hover, slides the primary label upward while
 * revealing an identical duplicate label from below with crisp spring physics.
 */
export function KineticText({ text, className = '' }: KineticTextProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`relative inline-flex overflow-hidden align-top leading-[1.15] ${className}`}>
      <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[115%] group-focus-visible:-translate-y-[115%]">
        {text}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 inline-block translate-y-[115%] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0"
      >
        {text}
      </span>
    </span>
  );
}

interface KineticPillProps {
  label: string;
  href?: string;
  onClick?: () => void;
  external?: boolean;
  variant?: 'primary' | 'outline' | 'accent';
  icon?: React.ReactNode;
  className?: string;
}

export function KineticPill({
  label,
  href,
  onClick,
  external = false,
  variant = 'primary',
  icon,
  className = '',
}: KineticPillProps) {
  const [hovered, setHovered] = useState(false);
  const prefersReduced = useReducedMotion();

  const variantStyles = {
    primary:
      'bg-[var(--ink)] text-[var(--bg)] border border-[var(--ink)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)]',
    outline:
      'bg-[var(--surface)] text-[var(--ink)] border border-[var(--border-strong)] hover:border-[var(--ink)]',
    accent:
      'bg-[var(--accent)] text-[var(--accent-ink)] border border-[var(--accent)] hover:bg-[var(--ink)] hover:border-[var(--ink)] hover:text-[var(--bg)]',
  }[variant];

  const inner = (
    <span className="inline-flex items-center gap-2.5">
      <span className="relative inline-flex overflow-hidden leading-[1.2]">
        <motion.span
          animate={{ y: !prefersReduced && hovered ? '-115%' : '0%' }}
          transition={{ type: 'spring', stiffness: 440, damping: 32 }}
          className="inline-block"
        >
          {label}
        </motion.span>
        <motion.span
          aria-hidden="true"
          animate={{ y: !prefersReduced && hovered ? '0%' : '115%' }}
          transition={{ type: 'spring', stiffness: 440, damping: 32 }}
          className="absolute inset-x-0 top-0 inline-block"
        >
          {label}
        </motion.span>
      </span>
      {icon && (
        <motion.span
          animate={{ x: !prefersReduced && hovered ? 2 : 0, y: !prefersReduced && hovered ? -2 : 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className="inline-flex items-center"
        >
          {icon}
        </motion.span>
      )}
    </span>
  );

  const sharedClass = `group inline-flex items-center justify-center rounded-full px-5 py-2.5 font-mono text-xs font-medium tracking-tight transition-colors duration-200 cursor-pointer select-none ${variantStyles} ${className}`;

  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className={sharedClass}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className={sharedClass}
    >
      {inner}
    </button>
  );
}


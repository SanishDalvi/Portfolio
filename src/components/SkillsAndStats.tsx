import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { StatItem } from '../data/portfolio';
import { KineticPill } from './KineticText';

interface SkillsAndStatsProps {
  onOpenResume: () => void;
}

function AnimatedStatNumber({ item }: { item: StatItem }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const prefersReduced = useReducedMotion();
  const [count, setCount] = useState(item.value ?? 0);

  useEffect(() => {
    if (item.value === null || prefersReduced) {
      setCount(item.value ?? 0);
      return;
    }
    if (!isInView) return;

    const target = item.value;
    const duration = 900;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    setCount(0);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, item.value, prefersReduced]);

  const renderedValue =
    item.displayText !== undefined
      ? item.displayText
      : `${item.prefix ?? ''}${count}${item.suffix ?? ''}`;

  return (
    <div ref={ref} className="flex flex-col justify-between gap-2.5 border-b border-[var(--border-strong)] pb-6">
      <div className="font-display text-4xl font-bold tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
        {renderedValue}
      </div>
      <p className="font-mono text-xs leading-relaxed text-[var(--accent)]">{item.label}</p>
    </div>
  );
}

export function SkillsAndStats({ onOpenResume }: SkillsAndStatsProps) {
  const { data } = usePortfolio();
  const prefersReduced = useReducedMotion();

  return (
    <section id="skills" className="py-20 sm:py-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45 }}
          className="mb-10"
        >
          <span className="font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
            {data.sections.skills.eyebrow}
          </span>
        </motion.div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-7 lg:col-span-6">
            {data.skillColumns.map((col, idx) => (
              <motion.div
                key={col.category}
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="border-b border-[var(--border-strong)] pb-6"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                    {col.category}
                  </h2>
                  <span className="font-mono text-xs text-[var(--muted)]" aria-hidden="true">
                    &lt;/&gt;
                  </span>
                </div>
                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                  {col.items.map((skill) => (
                    <li
                      key={skill}
                      className="text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)]"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="flex flex-col items-start justify-center gap-8 lg:col-span-6 lg:pl-6"
          >
            <p className="max-w-xl font-display text-xl font-medium leading-[1.55] tracking-[-0.02em] text-[var(--ink)] sm:text-2xl">
              {data.statement}
            </p>

            <KineticPill
              label={data.sections.skills.resumeLabel || 'My Resume'}
              onClick={onOpenResume}
              variant="accent"
              icon={<FileText className="h-4 w-4" aria-hidden="true" />}
              className="px-8 py-3.5 font-display text-sm font-bold tracking-tight"
            />
          </motion.div>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {data.stats.map((stat) => (
            <AnimatedStatNumber key={stat.label} item={stat} />
          ))}
        </div>
      </div>
    </section>
  );
}

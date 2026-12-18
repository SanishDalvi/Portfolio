import { motion, useReducedMotion } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';
import { CodeDivider } from './CodeDivider';

export function Process() {
  const { data } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const steps = data.processSteps;

  return (
    <section id="process" className="py-20 sm:py-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* Balanced Header */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45 }}
          className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end"
        >
          <div>
            <span className="mb-3 block font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
              {data.sections.process.eyebrow}
            </span>
            <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-5xl lg:text-6xl">
              {data.sections.process.headline}
            </h2>
          </div>

          <span className="font-mono text-xs tracking-wider text-[var(--muted)] uppercase">
            {data.sections.process.sideBadge}
          </span>
        </motion.div>

        <CodeDivider className="mb-16" />

        {/* 3 open editorial columns separated by crisp vertical hairlines with oversized mint numbers */}
        <div className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-0">
          {steps.map((step, idx) => (
            <motion.div
              key={`${step.number}-${idx}`}
              initial={prefersReduced ? false : { opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.48, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className={`flex flex-col justify-between ${
                idx > 0
                  ? 'border-t border-[var(--border-strong)] pt-10 md:border-t-0 md:border-l md:pt-0 md:pl-10'
                  : ''
              } ${idx < steps.length - 1 ? 'md:pr-10' : ''}`}
            >
              <div>
                <div className="mb-12 font-display text-7xl font-bold leading-none tracking-[-0.05em] text-[var(--accent)] sm:text-8xl">
                  {step.number}
                </div>

                <h3 className="mb-3 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                  {step.title}
                </h3>

                <p className="text-sm leading-[1.7] text-[var(--ink-secondary)] sm:text-base">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

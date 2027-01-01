import { motion, useReducedMotion } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';
import { CodeDivider } from './CodeDivider';

export function Process() {
  const { data } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const steps = data.processSteps;

  return (
    <section id="process" className="py-14 sm:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* Balanced Header */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 34, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.14 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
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

        <CodeDivider className="mb-10" />

        {/* 3 crisp editorial step cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {steps.map((step, idx) => (
            <motion.div
              key={`${step.number}-${idx}`}
              initial={prefersReduced ? false : { opacity: 0, y: 36, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.14 }}
              transition={{ duration: 0.62, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="editorial-card flex flex-col justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)]/85 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]/55 sm:p-7"
            >
              <div>
                <div className="mb-8 flex items-center justify-between border-b border-[var(--border)] pb-4">
                  <span className="font-display text-5xl font-bold leading-none tracking-[-0.05em] text-[var(--accent)] sm:text-6xl">
                    {step.number}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--muted)] uppercase">
                    PHASE {step.number}
                  </span>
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

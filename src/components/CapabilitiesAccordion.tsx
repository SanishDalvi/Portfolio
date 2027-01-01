import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { CodeDivider } from './CodeDivider';
import { KineticText } from './KineticText';

const VISUAL_BLUEPRINTS: Record<string, { label: string; codeLines: string[]; metric: string }> = {
  '01': {
    label: 'TABULAR & TIME-SERIES ML',
    metric: '0.9974 ROC-AUC',
    codeLines: [
      'pipeline = make_ensemble([XGBoost, LightGBM, CatBoost])',
      'cv_scores = stratified_kfold(X, y, n_splits=5)',
      'assert no_target_leakage(train_idx, val_idx)',
      'deploy_edge_inference(model, target="vercel-client")',
    ],
  },
  '02': {
    label: 'HYBRID RAG & COPILOTS',
    metric: '2.9x PEAK DETECT',
    codeLines: [
      'docs = hybrid_retrieve(bm25_index, dense_embeddings, q)',
      'telemetry = load_smart_meter_curves(window="24h")',
      'advisory = llm.generate(context=docs, stats=telemetry)',
      'benchmark_savings(advisory, baseline="led_85pct")',
    ],
  },
  '03': {
    label: 'SERVERLESS AUTOMATION',
    metric: '45m CRON · $0/MO',
    codeLines: [
      'on: schedule: [{ cron: "*/45 * * * *" }]',
      'stats = fetch_leetcode_graphql(cohort_handles)',
      'rollover_csv(stats, timezone="Asia/Kolkata", at="02:00")',
      'dispatch_smtp_digest(pending_peers, at="21:00")',
    ],
  },
  '04': {
    label: 'ALGORITHMS & MENTORSHIP',
    metric: 'RANK 21 · TOP 1%',
    codeLines: [
      '// C++20 Competitive Programming & DSA Mentorship',
      'int solved = 200; // LeetCode + Unstop DSA War Top 1%',
      'mentor_cohort(mlsc_tier2, peers=40, weekly_reviews=true);',
      'return optimal_complexity("O(n log n)");',
    ],
  },
};

export function CapabilitiesAccordion() {
  const { data } = usePortfolio();
  const items = data.capabilities;
  const [activeIndex, setActiveIndex] = useState<string>(() => items[0]?.index ?? '01');
  const prefersReduced = useReducedMotion();
  const baseId = useId();

  const activeItem = items.find((c) => c.index === activeIndex) ?? items[0];
  const currentIdx = activeItem?.index ?? '01';
  const defaultBlueprint = VISUAL_BLUEPRINTS[currentIdx] ?? VISUAL_BLUEPRINTS['01'];
  const activeBlueprint = {
    label: activeItem?.blueprintLabel || defaultBlueprint.label,
    metric: activeItem?.metric || activeItem?.highlights[0] || defaultBlueprint.metric,
    codeLines: activeItem?.codeLines?.length ? activeItem.codeLines : defaultBlueprint.codeLines,
  };
  const sidePhoto = data.sections.capabilities.sidePhoto;
  const sidePhotoCaption = data.sections.capabilities.sidePhotoCaption;

  return (
    <section id="capabilities" className="py-14 sm:py-20">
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
              {data.sections.capabilities.eyebrow}
            </span>
            <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-5xl lg:text-6xl">
              {data.sections.capabilities.headline}
            </h2>
          </div>

          <span className="font-mono text-xs tracking-wider text-[var(--muted)] uppercase">
            {data.sections.capabilities.sideBadge}
          </span>
        </motion.div>

        <CodeDivider className="mb-10" />

        {/* Devsync 2-column split: Left dynamic editorial preview/photo panel, Right numbered accordion */}
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left visual panel: uploaded photo if provided, otherwise animated telemetry blueprint */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            {sidePhoto ? (
              <div className="overflow-hidden rounded-[11px] border border-[var(--border-strong)] bg-[var(--surface)]">
                <img
                  src={sidePhoto}
                  alt={sidePhotoCaption || data.sections.capabilities.headline}
                  className="block h-auto w-full"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] px-5 py-3.5">
                  <span className="font-mono text-[11px] font-medium text-[var(--accent)]">
                    ({currentIdx}) // {activeItem?.title || activeBlueprint.label}
                  </span>
                  {sidePhotoCaption && (
                    <span className="font-mono text-[11px] text-[var(--muted)]">
                      {sidePhotoCaption}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="overflow-hidden rounded-[11px] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentIdx}
                    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                      <span className="font-mono text-[11px] font-medium tracking-wider text-[var(--accent)]">
                        ({currentIdx}) // {activeBlueprint.label}
                      </span>
                      <span className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 py-1 font-mono text-[10px] text-[var(--ink)]">
                        {activeBlueprint.metric}
                      </span>
                    </div>

                    {/* Minimalist code / telemetry blueprint */}
                    <div className="space-y-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-xs leading-relaxed">
                      {activeBlueprint.codeLines.map((line, i) => (
                        <div key={`${line}-${i}`} className="flex gap-3">
                          <span className="select-none text-[var(--muted)]">0{i + 1}</span>
                          <code className="break-all text-[var(--ink-secondary)]">{line}</code>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 font-mono text-[11px] text-[var(--muted)]">
                      <span>PRODUCTION-READY WORKFLOW</span>
                      <span className="flex items-center gap-1.5 text-[var(--accent)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                        ACTIVE
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Right stacked interactive accordion rows */}
          <div className="divide-y divide-[var(--border-strong)] border-b border-[var(--border-strong)] lg:col-span-7">
            {items.map((item) => {
              const isOpen = currentIdx === item.index;
              const panelId = `${baseId}-panel-${item.index}`;
              const headerId = `${baseId}-header-${item.index}`;

              return (
                <div
                  key={item.index}
                  onMouseEnter={() => setActiveIndex(item.index)}
                  className="transition-colors duration-200"
                >
                  <h3>
                    <button
                      id={headerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setActiveIndex(item.index)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 py-6 text-left transition-colors sm:py-7"
                    >
                      <span
                        className={`font-display text-xl font-bold tracking-[-0.02em] transition-colors sm:text-2xl ${
                          isOpen ? 'text-[var(--ink)]' : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {item.title}
                      </span>

                      <span
                        className={`shrink-0 font-mono text-sm transition-colors ${
                          isOpen ? 'font-semibold text-[var(--accent)]' : 'text-[var(--muted)]'
                        }`}
                      >
                        ({item.index})
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={headerId}
                        initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{
                          height: { type: 'spring', stiffness: 320, damping: 34 },
                          opacity: { duration: 0.22 },
                        }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-5 pb-7">
                          <p className="max-w-xl text-sm leading-[1.7] text-[var(--ink-secondary)] sm:text-base">
                            {item.description}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex flex-wrap gap-2">
                              {item.highlights.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 py-1 font-mono text-[11px] text-[var(--ink-secondary)]"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>

                            <a
                              href="#contact"
                              onClick={(e) => {
                                e.preventDefault();
                                document
                                  .querySelector('#contact')
                                  ?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
                              }}
                              className="group inline-flex items-center gap-1.5 border-b border-[var(--accent)] pb-1 font-mono text-xs font-semibold text-[var(--accent)] transition-opacity hover:opacity-80"
                            >
                              <KineticText text="Let's Connect" />
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

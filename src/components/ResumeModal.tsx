import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Printer, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  const { data } = usePortfolio();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      requestAnimationFrame(() => closeBtnRef.current?.focus({ preventScroll: true }));

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => {
        window.removeEventListener('keydown', onKeyDown);
        previousFocusRef.current?.focus({ preventScroll: true });
      };
    }
    return undefined;
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
        >
          {/* Backdrop */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[var(--backdrop)] backdrop-blur-md"
          />

          {/* Modal Card matching site typography (`Space Grotesk` + `Inter` + `JetBrains Mono`) and theme tokens */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[88dvh] w-full max-w-[880px] flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] font-sans text-[var(--ink)] shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-strong)] bg-[var(--surface)] px-5 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[var(--accent)]">//</span>
                <h2
                  id="resume-modal-title"
                  className="font-display text-sm font-bold tracking-[-0.02em] text-[var(--ink)] uppercase"
                >
                  Curriculum Vitae — {data.brand.fullName}
                </h2>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 font-display text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--ink)] hover:text-[var(--bg)]"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Print / PDF</span>
                </button>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Printable Resume Sheet — exact site font stack */}
            <div
              id="printable-resume"
              className="overscroll-contain overflow-y-auto bg-[var(--bg)] p-6 font-sans text-[var(--ink)] sm:p-8"
            >
              <div className="border-b border-[var(--border-strong)] pb-6">
                <h3 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--accent)] sm:text-4xl">
                  {data.brand.fullName}
                </h3>
                <p className="mt-2 font-sans text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {data.hero.intro}
                </p>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 font-display text-sm font-medium">
                  <span className="text-[var(--ink)]">{data.brand.email}</span>
                  <span className="text-[var(--ink)]">{data.brand.phone}</span>
                  <span className="text-[var(--muted)]">{data.brand.fullLocation}</span>
                </div>
              </div>

              <div className="mt-7 space-y-8 text-sm">
                <div>
                  <h4 className="mb-3 font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
                    // Education
                  </h4>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
                    <div>
                      <div className="font-display text-base font-bold tracking-[-0.02em] text-[var(--ink)]">
                        Pimpri Chinchwad College of Engineering (PCCOE), Pune
                      </div>
                      <div className="mt-1 font-sans text-xs leading-relaxed text-[var(--ink-secondary)]">
                        B.Tech in Computer Science &amp; Engineering (AI &amp; ML) · CGPA: 8.5 · Class XII: 92% · Class X: 95%
                      </div>
                    </div>
                    <span className="font-mono text-xs font-medium text-[var(--accent)]">
                      Expected May 2029
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="mb-3 font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
                    // Selected Engineering Projects ({data.projects.length})
                  </h4>
                  <ul className="space-y-3">
                    {data.projects.map((p) => (
                      <li
                        key={p.id}
                        className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-display text-base font-bold tracking-[-0.02em] text-[var(--ink)]">
                            {p.title}
                          </span>
                          <span className="font-mono text-[11px] font-medium text-[var(--accent)]">
                            {p.tags.join(' · ')}
                          </span>
                        </div>
                        <p className="mt-1.5 font-sans text-xs leading-relaxed text-[var(--ink-secondary)]">
                          {p.summary}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
                    <h4 className="mb-3 font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
                      // Technical Skills
                    </h4>
                    <div className="space-y-2.5 font-sans text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {data.skillColumns.map((col) => (
                        <p key={col.category}>
                          <strong className="font-display font-bold text-[var(--ink)]">
                            {col.category}:
                          </strong>{' '}
                          {col.items.join(', ')}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
                    <h4 className="mb-3 font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
                      // Certifications &amp; Milestones
                    </h4>
                    <ul className="space-y-2.5 font-sans text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {data.certifications.map((cert) => (
                        <li key={cert.id}>
                          <strong className="font-display font-bold text-[var(--ink)]">
                            {cert.title}
                          </strong>{' '}
                          — {cert.issuer} ({cert.year})
                        </li>
                      ))}
                      {data.milestones.slice(0, 3).map((m) => (
                        <li key={m.id}>
                          <strong className="font-display font-bold text-[var(--ink)]">
                            {m.title}:
                          </strong>{' '}
                          {m.organization}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

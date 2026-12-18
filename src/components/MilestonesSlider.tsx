import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Pause, Play, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { CodeDivider } from './CodeDivider';
import { KineticText } from './KineticText';
import { ShowcaseImage } from './ShowcaseImage';

interface DisplayCard {
  id: string;
  index: string;
  category: string;
  period: string;
  title: string;
  organization: string;
  summary: string;
  metrics: string[];
  url?: string;
  image?: string;
}

export function MilestonesSlider() {
  const { data } = usePortfolio();
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });
  const [tickerPaused, setTickerPaused] = useState(false);
  const [lightboxCard, setLightboxCard] = useState<DisplayCard | null>(null);
  const prefersReduced = useReducedMotion();

  // Merge milestones + image-based certifications into one horizontally scrollable showcase
  const cards: DisplayCard[] = useMemo(() => {
    const base: DisplayCard[] = data.milestones.map((m, idx) => ({
      id: m.id,
      index: String(idx + 1).padStart(2, '0'),
      category: m.category,
      period: m.period,
      title: m.title,
      organization: m.organization,
      summary: m.summary,
      metrics: m.metrics,
      image: m.image,
    }));

    const certCards: DisplayCard[] = data.certifications.map((c, idx) => ({
      id: c.id,
      index: String(base.length + idx + 1).padStart(2, '0'),
      category: 'Certification',
      period: c.year,
      title: c.title,
      organization: c.issuer,
      summary: `Verified credential issued by ${c.issuer} (${c.year}).`,
      metrics: [c.issuer, c.year],
      url: c.credentialUrl,
      image: c.image,
    }));

    return [...base, ...certCards];
  }, [data.milestones, data.certifications]);

  const scrollByCard = (dir: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.max(320, Math.round(track.clientWidth * 0.48));
    track.scrollBy({
      left: dir * step,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if ((e.target as HTMLElement).closest('a, button')) return;
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: track.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag.active || !track) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 4) drag.moved = true;
    track.scrollLeft = drag.scrollLeft - dx;
  };

  const onPointerEnd = () => {
    dragRef.current.active = false;
  };

  return (
    <section id="milestones" className="py-20 sm:py-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* Balanced Header */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45 }}
          className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end"
        >
          <div>
            <span className="mb-3 block font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
              {data.sections.milestones.eyebrow}
            </span>
            <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
              {data.sections.milestones.headline}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden font-mono text-[11px] tracking-wider text-[var(--muted)] uppercase sm:inline">
              01 — {String(cards.length).padStart(2, '0')} · SCROLL OR DRAG →
            </span>
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Scroll milestones left"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Scroll milestones right"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>

        <CodeDivider className="mb-12" />

        {/* Freely Scrollable Horizontal Track — Projects-style dynamic framing */}
        <div
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          role="region"
          aria-label="Scrollable milestones and certificates"
          className="flex cursor-grab snap-x snap-mandatory items-start gap-8 overflow-x-auto pb-6 select-none active:cursor-grabbing"
          style={{ scrollbarWidth: 'thin' }}
        >
          {cards.map((card) => (
            <article
              key={card.id}
              className="group flex w-[84vw] shrink-0 snap-start flex-col sm:w-[440px] lg:w-[500px]"
            >
              {/* Top Visual Frame — mirrors Projects.tsx (direct curved borders & adaptive height) */}
              {card.image ? (
                <button
                  type="button"
                  data-cursor-arrow
                  onClick={() => {
                    if (!dragRef.current.moved) setLightboxCard(card);
                  }}
                  aria-label={`View full certificate for ${card.title}`}
                  className="relative mb-6 block w-full cursor-zoom-in overflow-hidden rounded-[11px] border border-[var(--border-strong)] bg-transparent text-left"
                >
                  <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transform-none">
                    <ShowcaseImage
                      src={card.image}
                      alt={card.title}
                      defaultFit="auto"
                    />
                  </div>

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-4 left-4 inline-flex h-11 w-11 translate-y-2 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/95 text-[var(--accent)] opacity-0 shadow-lg backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </span>
                </button>
              ) : (
                <div className="relative mb-6 overflow-hidden rounded-[11px] border border-[var(--border-strong)] bg-[var(--surface)]">
                  <div className="flex min-h-[240px] flex-col justify-between bg-[var(--surface-subtle)] p-6 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02] motion-reduce:transform-none sm:aspect-[16/10]">
                    <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                      <span className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
                        // {card.category}
                      </span>
                      <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent)]">
                        {card.period}
                      </span>
                    </div>

                    <div className="my-3 space-y-2">
                      <div
                        aria-hidden="true"
                        className="font-display text-3xl font-bold leading-none text-[var(--accent)]/45 select-none"
                      >
                        “
                      </div>
                      <p className="font-sans text-sm leading-[1.65] text-[var(--ink-secondary)]">
                        {card.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 font-mono text-[10px] text-[var(--muted)]">
                      <span className="truncate pr-2 uppercase">{card.organization}</span>
                      <span className="shrink-0 font-semibold text-[var(--accent)]">VERIFIED</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Open Editorial Typography — mirrors Projects.tsx */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[var(--muted)]">
                    ({card.index}) · {card.category}
                  </span>
                  <span className="font-mono text-[11px] font-medium text-[var(--accent)]">
                    {card.period}
                  </span>
                </div>

                <h3 className="mb-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                  {card.title}
                </h3>

                <p className="mb-4 font-display text-sm font-semibold text-[var(--ink-secondary)]">
                  {card.organization}
                </p>

                {card.image && (
                  <p className="mb-4 font-sans text-sm leading-[1.65] text-[var(--ink-secondary)]">
                    {card.summary}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    {card.metrics.map((m) => (
                      <span
                        key={m}
                        className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-1 font-mono text-xs font-medium text-[var(--accent)]"
                      >
                        {m}
                      </span>
                    ))}
                  </div>

                  {card.url && (
                    <a
                      href={card.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/link inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                    >
                      <KineticText text="Verify" />
                      <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Monochrome Badge / Text Ticker */}
        <div className="mt-12 flex items-center gap-3 border-y border-[var(--border)] py-4">
          <div className="relative flex-1 overflow-hidden">
            <div
              className="ticker-animate flex items-center gap-8"
              data-paused={tickerPaused ? 'true' : 'false'}
            >
              {[0, 1].map((dup) => (
                <div
                  key={dup}
                  aria-hidden={dup === 1 ? 'true' : undefined}
                  className="flex shrink-0 items-center gap-8 pr-8"
                >
                  {data.tickerItems.map((item) => (
                    <div key={`${dup}-${item}`} className="flex items-center gap-8">
                      <span className="font-mono text-xs font-medium tracking-[0.16em] text-[var(--ink-secondary)] uppercase whitespace-nowrap">
                        {item}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-muted)]" aria-hidden="true" />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTickerPaused((prev) => !prev)}
            aria-label={tickerPaused ? 'Play credentials ticker' : 'Pause credentials ticker'}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            {tickerPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Full-Size Certificate Image Lightbox */}
      <AnimatePresence>
        {lightboxCard?.image && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxCard.title}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxCard(null)}
              className="fixed inset-0 bg-[var(--backdrop)] backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
                <div>
                  <span className="font-mono text-[11px] text-[var(--accent)]">
                    {lightboxCard.organization} · {lightboxCard.period}
                  </span>
                  <h4 className="font-display text-base font-bold text-[var(--ink)]">
                    {lightboxCard.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxCard(null)}
                  aria-label="Close certificate preview"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-[78dvh] overflow-auto bg-[var(--bg)] p-4">
                <img
                  src={lightboxCard.image}
                  alt={lightboxCard.title}
                  className="mx-auto block h-auto max-h-[72dvh] w-auto max-w-full rounded-lg"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

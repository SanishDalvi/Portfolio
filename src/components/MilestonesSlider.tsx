import { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  Maximize2,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { usePortfolio, type CertificationItem } from '../context/PortfolioContext';
import type { MilestoneCard } from '../data/portfolio';
import { CodeDivider } from './CodeDivider';
import { KineticText } from './KineticText';
import { Reveal } from './ScrollReveal';
import { ShowcaseImage } from './ShowcaseImage';

interface IssuerBrand {
  monogram: string;
  color: string;
  subtitle: string;
}

function getIssuerBrand(issuer: string): IssuerBrand {
  if (/google/i.test(issuer)) {
    return { monogram: 'GC', color: '#4285F4', subtitle: 'Cloud Credential' };
  }
  if (/nptel|swayam|iit/i.test(issuer)) {
    return { monogram: 'NP', color: '#F59E0B', subtitle: 'Academic Honor' };
  }
  if (/sih|ministry|india|hackathon/i.test(issuer)) {
    return { monogram: 'SIH', color: '#10B981', subtitle: 'National Event' };
  }
  if (/odyssey|llm|openai|microsoft|azure|aws|meta|coursera/i.test(issuer)) {
    return { monogram: issuer.slice(0, 2).toUpperCase(), color: '#8B5CF6', subtitle: 'AI Workshop' };
  }
  const letters = issuer
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
  return { monogram: letters || 'CR', color: 'var(--accent)', subtitle: 'Verified' };
}

function CertificateCard({
  cert,
  index,
  onPreview,
}: {
  cert: CertificationItem;
  index: number;
  onPreview: (cert: CertificationItem) => void;
}) {
  const brand = getIssuerBrand(cert.issuer);
  const displayIdx = String(index + 1).padStart(2, '0');

  return (
    <article className="editorial-card cert-card-sheen group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-[var(--accent)]/60 hover:shadow-[0_18px_40px_-22px_var(--glow)] sm:flex-row">
      {/* Left Visual Crest or Real Certificate Thumbnail */}
      {cert.image ? (
        <button
          type="button"
          data-cursor-arrow
          onClick={() => onPreview(cert)}
          aria-label={`View full certificate for ${cert.title}`}
          className="relative block aspect-[16/10] w-full shrink-0 cursor-zoom-in overflow-hidden border-b border-[var(--border)] bg-[var(--bg)] sm:aspect-auto sm:w-44 sm:border-r sm:border-b-0"
        >
          <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] motion-reduce:transform-none">
            <ShowcaseImage
              src={cert.image}
              alt={cert.title}
              defaultFit="cover"
              aspectClass="h-full w-full"
            />
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/90 text-[var(--accent)] opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </span>
        </button>
      ) : (
        <div className="bg-architectural-grid relative flex w-full shrink-0 flex-row items-center justify-between overflow-hidden border-b border-[var(--border)] bg-[var(--bg)] p-5 sm:w-40 sm:flex-col sm:justify-between sm:border-r sm:border-b-0">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-45"
            style={{ backgroundColor: brand.color }}
          />
          <span
            aria-hidden="true"
            className="absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[var(--accent)]/40"
          />
          <span
            aria-hidden="true"
            className="absolute right-2.5 bottom-2.5 h-2.5 w-2.5 border-r border-b border-[var(--accent)]/40"
          />

          <div
            className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] font-display text-lg font-bold tracking-tight shadow-sm transition-transform duration-300 group-hover:scale-105"
            style={{ color: brand.color }}
          >
            {brand.monogram}
          </div>

          <div className="relative z-10 text-right sm:text-center">
            <span className="block font-mono text-[10px] tracking-[0.14em] text-[var(--muted)] uppercase">
              {brand.subtitle}
            </span>
            <span className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[var(--accent)]">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              CERT #{displayIdx}
            </span>
          </div>
        </div>
      )}

      {/* Right Metadata & Actions */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-[var(--accent)] uppercase">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              {cert.issuer}
            </span>
            <span className="shrink-0 rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--ink)]">
              {cert.year}
            </span>
          </div>

          <h3 className="font-display text-lg font-bold leading-snug tracking-[-0.02em] text-[var(--ink)] sm:text-xl">
            {cert.title}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3.5 font-mono text-xs">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-secondary)]">
            <BadgeCheck className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            Verified Credential
          </span>

          <div className="flex items-center gap-3">
            {cert.image && (
              <button
                type="button"
                onClick={() => onPreview(cert)}
                className="cursor-pointer font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent)]"
              >
                Preview
              </button>
            )}
            {cert.credentialUrl && (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link inline-flex items-center gap-1 font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
              >
                <KineticText text="Verify" />
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function AchievementCard({ card, index }: { card: MilestoneCard; index: number }) {
  return (
    <article className="editorial-card group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/60">
      {/* Subtle oversized index watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 right-4 font-display text-7xl font-bold tracking-[-0.06em] text-[var(--ink)]/[0.04] select-none transition-colors group-hover:text-[var(--accent)]/[0.08]"
      >
        {String(index + 1).padStart(2, '0')}
      </span>

      <div className="relative z-10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
            <Trophy className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            {card.category}
          </span>
          <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent)]">
            {card.period}
          </span>
        </div>

        {card.image && (
          <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
            <ShowcaseImage
              src={card.image}
              alt={card.title}
              defaultFit="cover"
              aspectClass="aspect-[16/9]"
            />
          </div>
        )}

        <div>
          <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-2xl">
            {card.title}
          </h3>
          <p className="mt-1 font-display text-sm font-semibold text-[var(--accent)]">
            {card.organization}
          </p>
        </div>

        <p className="text-sm leading-[1.7] text-[var(--ink-secondary)]">
          {card.summary}
        </p>
      </div>

      <div className="relative z-10 mt-5 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
        {card.metrics.map((m) => (
          <span
            key={m}
            className="rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--accent)]"
          >
            {m}
          </span>
        ))}
      </div>
    </article>
  );
}

export function MilestonesSlider() {
  const { data } = usePortfolio();
  const [tickerPaused, setTickerPaused] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'certificates' | 'achievements'>('all');
  const [lightboxCert, setLightboxCert] = useState<CertificationItem | null>(null);
  const prefersReduced = useReducedMotion();
  const tabsId = useId();

  useEffect(() => {
    if (!lightboxCert) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxCert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxCert]);

  const tabs: Array<{
    id: 'all' | 'certificates' | 'achievements';
    label: string;
    icon: typeof Award;
  }> = [
    { id: 'all', label: 'All', icon: Sparkles },
    { id: 'achievements', label: `Achievements (${data.milestones.length})`, icon: Trophy },
    { id: 'certificates', label: `Certificates (${data.certifications.length})`, icon: Award },
  ];

  const handleTabKey = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (idx + 1) % tabs.length;
    setActiveTab(tabs[next].id);
  };

  return (
    <section id="milestones" className="py-14 sm:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* Header + Single-Line Filter Switcher */}
        <Reveal className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <span className="block font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
              {data.sections.milestones.eyebrow}
            </span>
            <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
              {data.sections.milestones.headline}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter achievements and certificates"
            className="inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-[var(--border-strong)] bg-[var(--surface)] p-1"
            style={{ scrollbarWidth: 'none' }}
          >
            {tabs.map((tab, idx) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`${tabsId}-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`${tabsId}-panel`}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKey(e, idx)}
                  className={`relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-xs font-medium whitespace-nowrap transition-colors sm:px-4 ${
                    selected
                      ? 'text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="achievements-tab-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[var(--accent)]"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <CodeDivider className="mb-10" />

        <div id={`${tabsId}-panel`} role="tabpanel">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-12"
            >
              {/* Achievements 2x2 Grid */}
              {(activeTab === 'all' || activeTab === 'achievements') && (
                <div className="space-y-5">
                  {activeTab === 'all' && (
                    <div className="flex items-center justify-between">
                      <h3 className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)] uppercase">
                        // Leadership, Hackathons &amp; Recognition
                      </h3>
                      <span className="font-mono text-[11px] text-[var(--muted)]">
                        {String(data.milestones.length).padStart(2, '0')} HIGHLIGHTS
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {data.milestones.map((card, idx) => (
                      <motion.div
                        key={card.id}
                        initial={prefersReduced ? false : { opacity: 0, y: 34, scale: 0.975 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.12 }}
                        transition={{
                          duration: 0.62,
                          delay: (idx % 2) * 0.12,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        <AchievementCard card={card} index={idx} />
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Balanced Landscape Certificates Grid (2x2 with 4 certs — zero orphan cards) */}
              {(activeTab === 'all' || activeTab === 'certificates') && (
                <div className="space-y-5">
                  {activeTab === 'all' && (
                    <div className="flex items-center justify-between">
                      <h3 className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)] uppercase">
                        // Verified Certificates &amp; Credentials
                      </h3>
                      <span className="font-mono text-[11px] text-[var(--muted)]">
                        {String(data.certifications.length).padStart(2, '0')} CREDENTIALS
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    {data.certifications.map((cert, idx) => (
                      <motion.div
                        key={cert.id}
                        initial={prefersReduced ? false : { opacity: 0, y: 34, scale: 0.975 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.12 }}
                        transition={{
                          duration: 0.62,
                          delay: (idx % 2) * 0.12,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        <CertificateCard cert={cert} index={idx} onPreview={setLightboxCert} />
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Monochrome Badge / Text Ticker */}
        <div className="mt-12 flex items-center gap-3 border-y border-[var(--border)] py-4">
          <div className="edge-fade-mask relative flex-1 overflow-hidden">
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
                      <span className="whitespace-nowrap font-mono text-xs font-medium tracking-[0.16em] text-[var(--ink-secondary)] uppercase">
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
        {lightboxCert?.image && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxCert.title}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxCert(null)}
              className="fixed inset-0 bg-[var(--backdrop)] backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] px-5 py-3.5">
                <div>
                  <span className="font-mono text-[11px] text-[var(--accent)]">
                    {lightboxCert.issuer} · {lightboxCert.year}
                  </span>
                  <h4 className="font-display text-base font-bold text-[var(--ink)]">
                    {lightboxCert.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxCert(null)}
                  aria-label="Close certificate preview"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-[78dvh] overflow-auto bg-[var(--bg)] p-4">
                <img
                  src={lightboxCert.image}
                  alt={lightboxCert.title}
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

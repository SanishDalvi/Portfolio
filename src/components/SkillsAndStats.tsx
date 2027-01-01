import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import {
  Code2,
  FileText,
  GraduationCap,
  Pause,
  Play,
  Trophy,
  Users,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { StatItem } from '../data/portfolio';
import { ArcTechMarquee } from './ArcTechMarquee';
import { KineticPill } from './KineticText';
import { Reveal, StaggerGrid, StaggerItem } from './ScrollReveal';

interface SkillsAndStatsProps {
  onOpenResume: () => void;
}

const STAT_ICONS = [Code2, Users, Trophy, GraduationCap];

function AnimatedStatCard({ item, index }: { item: StatItem; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const prefersReduced = useReducedMotion();
  const [count, setCount] = useState(item.value ?? 0);
  const Icon = STAT_ICONS[index % STAT_ICONS.length];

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
    <div
      ref={ref}
      className="editorial-card group flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]/55"
    >
      <div className="min-w-0">
        <div className="font-display text-2xl font-bold tabular-nums tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
          {renderedValue}
        </div>
        <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--accent)]">
          {item.label}
        </p>
      </div>
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--accent)] transition-colors group-hover:border-[var(--accent)]/50">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
    </div>
  );
}

export function SkillsAndStats({ onOpenResume }: SkillsAndStatsProps) {
  const { data } = usePortfolio();
  const [marqueePaused, setMarqueePaused] = useState(false);

  const allSkills = useMemo(
    () => data.skillColumns.flatMap((col) => col.items),
    [data.skillColumns]
  );

  // Split across two box-free arcing rows drifting in opposite directions
  const [rowOne, rowTwo] = useMemo(() => {
    const mid = Math.ceil(allSkills.length / 2);
    const first = allSkills.slice(0, mid);
    const second = allSkills.slice(mid);
    return [first.length ? first : allSkills, second.length ? second : allSkills];
  }, [allSkills]);

  return (
    <section id="skills" className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* Compact Header + Resume Button */}
        <Reveal className="mb-6 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-2">
            <span className="block font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
              {data.sections.skills.eyebrow} · Tech Stack
            </span>
            <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
              Tools &amp; Highlights
            </h2>
            <p className="text-sm leading-[1.65] text-[var(--ink-secondary)]">
              {data.statement}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMarqueePaused((p) => !p)}
              aria-label={marqueePaused ? 'Play tech stack marquee' : 'Pause tech stack marquee'}
              title={marqueePaused ? 'Resume scrolling' : 'Pause scrolling'}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {marqueePaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <KineticPill
              label={data.sections.skills.resumeLabel || 'My Resume'}
              onClick={onOpenResume}
              variant="accent"
              icon={<FileText className="h-4 w-4" aria-hidden="true" />}
              className="px-6 py-2.5 font-display text-sm font-bold tracking-tight"
            />
          </div>
        </Reveal>
      </div>

      {/* Full-width, Box-Free Center-Arcing Auto-Scrolling Tech Stack */}
      <div className="relative my-4 w-full overflow-x-clip py-2">
        <ArcTechMarquee
          items={rowOne}
          paused={marqueePaused}
          direction={-1}
          speed={48}
          arcDepth={32}
          maxTilt={4.5}
        />
        <ArcTechMarquee
          items={rowTwo}
          paused={marqueePaused}
          direction={1}
          speed={40}
          arcDepth={24}
          maxTilt={3.5}
          className="-mt-4"
        />
      </div>

      <div className="mx-auto mt-6 max-w-[1440px] px-5 sm:px-10">
        {/* Compact Highlight Stats Row */}
        <StaggerGrid className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {data.stats.map((stat, idx) => (
            <StaggerItem key={stat.label} y={20}>
              <AnimatedStatCard item={stat} index={idx} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}

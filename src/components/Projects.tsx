import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Github } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { CodeDivider } from './CodeDivider';
import { KineticPill, KineticText } from './KineticText';
import { ProjectVisual } from './ProjectVisual';
import { ShowcaseImage } from './ShowcaseImage';

export function Projects() {
  const { data } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const projects = data.projects;

  return (
    <section id="work" className="py-14 sm:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* Balanced Split Section Header */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 34, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.14 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end"
        >
          <div>
            <span className="mb-3 block font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
              {data.sections.projects.eyebrow}
            </span>
            <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-5xl lg:text-6xl">
              {data.sections.projects.headline}
            </h2>
          </div>

          <span className="font-mono text-xs tracking-wider text-[var(--muted)] uppercase">
            01 — {String(projects.length).padStart(2, '0')} SELECTED BUILDS
          </span>
        </motion.div>

        <CodeDivider className="mb-10" />

        {/* Dynamic 2-column responsive grid (automatically adjusts to odd/even project counts) */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {projects.map((project, idx) => {
            const isFullWidthLast = idx === projects.length - 1 && projects.length % 2 === 1;
            const primaryUrl = project.liveUrl || project.githubUrl;
            const displayIndex = String(idx + 1).padStart(2, '0');

            const previewInner = (
              <>
                <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transform-none">
                  {project.image ? (
                    <ShowcaseImage
                      src={project.image}
                      alt={project.title}
                      frame={project.imageFrame}
                      defaultFit="auto"
                    />
                  ) : (
                    <div className="min-h-[250px] sm:aspect-[16/10] flex flex-col">
                      <ProjectVisual type={project.visualType} />
                    </div>
                  )}
                </div>

                {primaryUrl && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-4 left-4 inline-flex h-12 w-12 translate-y-2 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/95 text-[var(--accent)] opacity-0 shadow-lg backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
                  >
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                )}
              </>
            );

            return (
              <motion.article
                key={project.id}
                initial={prefersReduced ? false : { opacity: 0, y: 40, scale: 0.975 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.64, delay: (idx % 2) * 0.12, ease: [0.16, 1, 0.3, 1] }}
                className={`editorial-card group flex flex-col rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)]/80 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]/55 ${
                  isFullWidthLast ? 'md:col-span-2 md:grid md:grid-cols-12 md:items-center md:gap-8' : ''
                }`}
              >
                {primaryUrl ? (
                  <a
                    href={primaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor-arrow
                    aria-label={`Open ${project.title}`}
                    className={`relative block overflow-hidden rounded-[11px] border border-[var(--border-strong)] ${
                      project.image && (!project.imageFrame?.fit || project.imageFrame.fit === 'auto')
                        ? 'bg-transparent'
                        : 'bg-[var(--surface)]'
                    } ${
                      isFullWidthLast ? 'md:col-span-6' : 'mb-6'
                    }`}
                  >
                    {previewInner}
                  </a>
                ) : (
                  <div
                    data-cursor-arrow
                    className={`relative overflow-hidden rounded-[11px] border border-[var(--border-strong)] ${
                      project.image && (!project.imageFrame?.fit || project.imageFrame.fit === 'auto')
                        ? 'bg-transparent'
                        : 'bg-[var(--surface)]'
                    } ${
                      isFullWidthLast ? 'md:col-span-6' : 'mb-6'
                    }`}
                  >
                    {previewInner}
                  </div>
                )}

                <div className={`flex flex-1 flex-col justify-between ${isFullWidthLast ? 'mt-6 md:col-span-6 md:mt-0' : ''}`}>
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[var(--muted)]">
                        ({displayIndex}) · {project.subtitle}
                      </span>
                      <span className="font-mono text-[11px] font-medium text-[var(--accent)]">
                        {project.metricBadge}
                      </span>
                    </div>

                    <h3 className="mb-2.5 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                      {project.title}
                    </h3>

                    <p className="mb-5 text-sm leading-[1.7] text-[var(--ink-secondary)]">
                      {project.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-1 font-mono text-xs font-medium text-[var(--accent)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-4 font-mono text-xs">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/link inline-flex items-center gap-1 font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                        >
                          <KineticText text="Live Demo" />
                          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/link inline-flex items-center gap-1 font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent)]"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          <KineticText text="GitHub" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div className="mt-16 flex justify-center">
          <KineticPill
            label={data.sections.projects.ctaLabel || 'View More on GitHub'}
            href={data.sections.projects.ctaUrl || 'https://github.com/SanishDalvi'}
            external
            variant="accent"
            icon={<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
            className="px-8 py-3.5 text-xs font-semibold"
          />
        </div>
      </div>
    </section>
  );
}

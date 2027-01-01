import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  Blocks,
  Clock,
  Database,
  Download,
  Filter,
  Github,
  Puzzle,
  Sparkles,
  Star,
  Table2,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { CodeDivider } from './CodeDivider';
import { KineticPill } from './KineticText';
import { Reveal, ScrollDrift, StaggerGrid, StaggerItem } from './ScrollReveal';

interface MarketplaceStats {
  version: string;
  installs: number;
  downloads: number;
  rating: number;
  ratingCount: number;
}

const EXTENSION_ID = 'SanishDalvi.parquet-csv-viewer';
const MARKETPLACE_URL = `https://marketplace.visualstudio.com/items?itemName=${EXTENSION_ID}`;
const GITHUB_URL = 'https://github.com/SanishDalvi/CSV-Parquet-Viewer';

// Verified live snapshot from Microsoft VS Code Marketplace API
const FALLBACK_STATS: MarketplaceStats = {
  version: '0.5.0',
  installs: 7,
  downloads: 85,
  rating: 5.0,
  ratingCount: 3,
};

const FEATURES = [
  { icon: Table2, label: 'Edit Cells In Place' },
  { icon: Database, label: 'Run SQL Queries' },
  { icon: Filter, label: 'Excel-Style Filters' },
  { icon: Blocks, label: 'Schema Inspector' },
];

const PREVIEW_ROWS = [
  { id: '01', model: 'LightGBM', auc: '0.9974', f1: '92.44%', status: 'PROD' },
  { id: '02', model: 'XGBoost', auc: '0.9612', f1: '84.10%', status: 'PASS' },
  { id: '03', model: 'CatBoost', auc: '0.9588', f1: '82.75%', status: 'PASS' },
  { id: '04', model: 'Quad-Ens', auc: '0.9372', f1: '68.44%', status: 'BASE' },
];

export function VSCodeExtensions() {
  const { data } = usePortfolio();
  const [stats, setStats] = useState<MarketplaceStats>(FALLBACK_STATS);

  useEffect(() => {
    const controller = new AbortController();
    fetch('https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json;api-version=3.0-preview.1',
      },
      body: JSON.stringify({
        filters: [
          {
            criteria: [
              { filterType: 7, value: EXTENSION_ID },
            ],
            pageNumber: 1,
            pageSize: 1,
          },
        ],
        flags: 914,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const ext = json?.results?.[0]?.extensions?.[0];
        if (!ext) return;
        const statMap = new Map<string, number>();
        for (const s of ext.statistics || []) {
          statMap.set(s.statisticName, Number(s.value) || 0);
        }
        setStats({
          version: ext.versions?.[0]?.version || FALLBACK_STATS.version,
          installs: statMap.get('install') ?? FALLBACK_STATS.installs,
          downloads: statMap.get('downloadCount') ?? FALLBACK_STATS.downloads,
          rating: Number((statMap.get('averagerating') ?? FALLBACK_STATS.rating).toFixed(1)),
          ratingCount: statMap.get('ratingcount') ?? FALLBACK_STATS.ratingCount,
        });
      })
      .catch(() => {
        // Keep verified fallback stats
      });

    return () => controller.abort();
  }, []);

  return (
    <section id="extensions" className="py-14 sm:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <Reveal className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <span className="block font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
              // VS Code Marketplace · Published Tooling
            </span>
            <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
              VS Code Extensions
            </h2>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3.5 py-1.5 font-mono text-[11px] font-medium text-[var(--accent)]">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Verified Publisher: SanishDalvi
          </span>
        </Reveal>

        <CodeDivider className="mb-10" />

        <StaggerGrid className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Primary Published Extension Card */}
          <StaggerItem className="lg:col-span-8">
            <article className="editorial-card cert-card-sheen flex h-full flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 transition-all duration-300 hover:border-[var(--accent)]/60 sm:p-7">
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-center">
                {/* Details Column */}
                <div className="space-y-5 xl:col-span-7">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Puzzle className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--ink)]">
                      v{stats.version}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)]">
                      <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                      {stats.rating.toFixed(1)} ({stats.ratingCount})
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--muted)]">
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      {stats.downloads} downloads · {stats.installs} installs
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-3xl">
                      Parquet, CSV &amp; Excel Viewer &amp; Editor
                    </h3>
                    <p className="mt-2.5 text-sm leading-[1.7] text-[var(--ink-secondary)]">
                      Zero-dependency binary Parquet, CSV &amp; TSV editor built right into VS Code.
                      Edit cells in place, run SQL queries, apply Excel-style column filters, and
                      inspect schemas — without spinning up Python or Jupyter.
                    </p>
                  </div>

                  {/* Feature Pills */}
                  <div className="flex flex-wrap gap-2">
                    {FEATURES.map(({ icon: Icon, label }) => (
                      <span
                        key={label}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1 font-mono text-[11px] text-[var(--ink-secondary)]"
                      >
                        <Icon className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        {label}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Crisp VS Code Editor Mockup */}
                <ScrollDrift offset={14} className="xl:col-span-5">
                  <div className="overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] shadow-lg">
                    <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                      </div>
                      <span className="font-mono text-[10px] text-[var(--ink-secondary)]">
                        metrics.parquet
                      </span>
                      <span className="font-mono text-[9px] text-[var(--accent)]">SQL</span>
                    </div>

                    <div className="divide-y divide-[var(--border)] font-mono text-[10px]">
                      <div className="grid grid-cols-12 bg-[var(--surface)]/70 px-3 py-1.5 text-[var(--muted)]">
                        <span className="col-span-2">#</span>
                        <span className="col-span-4">model</span>
                        <span className="col-span-3">roc_auc</span>
                        <span className="col-span-3 text-right">f1</span>
                      </div>
                      {PREVIEW_ROWS.map((row) => (
                        <div
                          key={row.id}
                          className="grid grid-cols-12 items-center px-3 py-1.5 text-[var(--ink-secondary)]"
                        >
                          <span className="col-span-2 text-[var(--muted)]">{row.id}</span>
                          <span className="col-span-4 font-semibold text-[var(--ink)]">
                            {row.model}
                          </span>
                          <span className="col-span-3 text-[var(--accent)]">{row.auc}</span>
                          <span className="col-span-3 text-right">{row.f1}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 font-mono text-[9px] text-[var(--muted)]">
                      <span>0 Python deps · Binary Parquet</span>
                      <span className="text-[var(--accent)]">Editable</span>
                    </div>
                  </div>
                </ScrollDrift>
              </div>

              {/* Action Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--muted)]">
                  <span>TypeScript</span>
                  <span>·</span>
                  <span>Data Science</span>
                  <span>·</span>
                  <span>Visualization</span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2 font-mono text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    Source
                  </a>
                  <KineticPill
                    label="Install Extension"
                    href={MARKETPLACE_URL}
                    external
                    variant="accent"
                    icon={<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
                    className="px-6 py-2.5 text-xs font-semibold"
                  />
                </div>
              </div>
            </article>
          </StaggerItem>

          {/* Upcoming / Planned Extensions Roadmap Card */}
          <StaggerItem className="lg:col-span-4">
            <article className="editorial-card flex h-full flex-col justify-between gap-6 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)]/65 p-6 transition-all duration-300 hover:border-[var(--accent)]/50">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1 font-mono text-[10px] font-medium text-[var(--accent)] uppercase">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    In Planning
                  </span>
                  <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                </div>

                <div>
                  <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                    More Extensions Coming Soon
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.7] text-[var(--ink-secondary)]">
                    Actively planning additional zero-bloat VS Code tools focused on AI/ML
                    workflows, fast data inspection, and developer productivity right inside the
                    editor.
                  </p>
                </div>

                <div className="space-y-2.5 border-t border-[var(--border)] pt-4 font-mono text-xs text-[var(--ink-secondary)]">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                    <span>No external runtime or heavy setup</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                    <span>Built for ML, Data &amp; CS engineers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                    <span>Open-source on GitHub</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-4">
                <a
                  href={`mailto:${data.brand.email}?subject=VS%20Code%20Extension%20Idea`}
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent)] transition-opacity hover:opacity-80"
                >
                  Suggest an extension idea
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          </StaggerItem>
        </StaggerGrid>
      </div>
    </section>
  );
}

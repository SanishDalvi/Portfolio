import { useEffect, useId, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  BookMarked,
  Flame,
  GitFork,
  GitMerge,
  GitPullRequest,
  Github,
  Star,
  Users,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { CodeDivider } from './CodeDivider';
import { KineticPill } from './KineticText';
import { Reveal } from './ScrollReveal';

interface GitHubProfileStats {
  publicRepos: number;
  followers: number;
  totalPRs: number;
  mergedPRs: number;
}

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface PullRequestItem {
  id: string;
  title: string;
  repo: string;
  number: number;
  state: 'merged' | 'open';
  url: string;
  date: string;
}

interface RepoCard {
  name: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  url: string;
}

// Verified fallback snapshot from GitHub API for SanishDalvi (refreshed live on mount)
const FALLBACK_STATS: GitHubProfileStats = {
  publicRepos: 45,
  followers: 10,
  totalPRs: 51,
  mergedPRs: 20,
};

const FALLBACK_PRS: PullRequestItem[] = [
  {
    id: 'growthsent-95',
    title: 'feat(mail): add read-only folder counts for the current project',
    repo: 'kunalraha-ai/GrowthSent',
    number: 95,
    state: 'merged',
    url: 'https://github.com/kunalraha-ai/GrowthSent/pull/95',
    date: '2027-01-01',
  },
  {
    id: 'sli-244',
    title: 'refactor: unify duplicate DB helpers in admin_panel.py with database.py',
    repo: 'Kuldeeep18/Smart-Link-Intelligence',
    number: 244,
    state: 'merged',
    url: 'https://github.com/Kuldeeep18/Smart-Link-Intelligence/pull/244',
    date: '2026-12-31',
  },
  {
    id: 'pqc-451',
    title: 'feat(html): add standalone offline HTML report output (--html / --html-out)',
    repo: 'sujalmallick/pqc-migration-skill',
    number: 451,
    state: 'merged',
    url: 'https://github.com/sujalmallick/pqc-migration-skill/pull/451',
    date: '2026-12-31',
  },
  {
    id: 'leakedapis-32',
    title: 'fix(dashboard): keep last valid data and show stale status on refresh errors',
    repo: 'parasraju/LeakedAPIs',
    number: 32,
    state: 'merged',
    url: 'https://github.com/parasraju/LeakedAPIs/pull/32',
    date: '2026-12-31',
  },
  {
    id: 'dineos-181',
    title: 'feat(security): support rotating and revoking table QR tokens',
    repo: 'bhav-17/DineOS',
    number: 181,
    state: 'merged',
    url: 'https://github.com/bhav-17/DineOS/pull/181',
    date: '2026-12-31',
  },
  {
    id: 'sagad-78',
    title: 'feat(discord): add OCS v0.1 connector manifest and strict wire-shape mock tests',
    repo: 'ArulSrivastva/Sagad',
    number: 78,
    state: 'merged',
    url: 'https://github.com/ArulSrivastva/Sagad/pull/78',
    date: '2026-12-31',
  },
  {
    id: 'wirecheck-495',
    title: 'fix(wc201): report unknown keys in TypedDict literals and subscripts',
    repo: 'NAMAN-VERMA-02/wirecheck',
    number: 495,
    state: 'merged',
    url: 'https://github.com/NAMAN-VERMA-02/wirecheck/pull/495',
    date: '2026-12-31',
  },
  {
    id: 'cse-portal-96',
    title: 'feat: add collaborative community notes contribution system',
    repo: 'rohan-kakde/btech-cse-portal',
    number: 96,
    state: 'merged',
    url: 'https://github.com/rohan-kakde/btech-cse-portal/pull/96',
    date: '2026-12-31',
  },
  {
    id: 'vilok-399',
    title: 'feat(prototype): add exact-decimal fixed-rate installment schedule',
    repo: 'sazid63/ViLok',
    number: 399,
    state: 'open',
    url: 'https://github.com/sazid63/ViLok/pull/399',
    date: '2027-01-01',
  },
  {
    id: 'eventbuddy-418',
    title: 'feat(polls): add authorized early close and safe archive/delete',
    repo: 'TGW-Innovators/EventBuddy-TGW',
    number: 418,
    state: 'open',
    url: 'https://github.com/TGW-Innovators/EventBuddy-TGW/pull/418',
    date: '2027-01-01',
  },
  {
    id: 'gopher-51',
    title: 'feat(fetch): cache complete GitHub file contents by repo and blob SHA',
    repo: 'pyarchana/gopher',
    number: 51,
    state: 'open',
    url: 'https://github.com/pyarchana/gopher/pull/51',
    date: '2027-01-01',
  },
  {
    id: 'gitcompare-188',
    title: 'perf(github-api): parallelize getUserRepos pagination',
    repo: 'Kuldeeep18/gitcompare',
    number: 188,
    state: 'open',
    url: 'https://github.com/Kuldeeep18/gitcompare/pull/188',
    date: '2027-01-01',
  },
];

const LANG_COLORS: Record<string, string> = {
  Python: '#3572A5',
  TypeScript: '#3178C6',
  JavaScript: '#F1E05A',
  'C++': '#F34B7D',
  C: '#94A3B8',
  Java: '#B07219',
  HTML: '#E34C26',
  CSS: '#563D7C',
  'Jupyter Notebook': '#DA5B0B',
};

const CACHE_KEY_PREFIX = 'portfolio-gh-v2-';
const CACHE_TTL_MS = 10 * 60 * 1000;

function extractGitHubUsername(url?: string): string {
  if (!url) return 'SanishDalvi';
  const match = url.match(/github\.com\/([^/?#]+)/i);
  return match?.[1] || 'SanishDalvi';
}

function repoOwnerAvatar(repo: string): string {
  const owner = repo.split('/')[0] || 'github';
  return `https://github.com/${encodeURIComponent(owner)}.png?size=48`;
}

function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return iso.slice(0, 10);
  }
}

function buildHeatmapWeeks(days: ContributionDay[]): Array<Array<ContributionDay | null>> {
  if (!days.length) return [];
  const firstDate = new Date(`${days[0].date}T00:00:00`);
  const padStart = Number.isNaN(firstDate.getTime()) ? 0 : firstDate.getDay();
  const padded: Array<ContributionDay | null> = [
    ...Array.from({ length: padStart }, () => null),
    ...days,
  ];
  const weeks: Array<Array<ContributionDay | null>> = [];
  for (let i = 0; i < padded.length; i += 7) {
    const slice = padded.slice(i, i + 7);
    while (slice.length < 7) slice.push(null);
    weeks.push(slice);
  }
  return weeks;
}

function computeStreakStats(days: ContributionDay[]) {
  let activeDays = 0;
  let longest = 0;
  let run = 0;
  for (const d of days) {
    if (d.count > 0) {
      activeDays += 1;
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 0;
    }
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].count > 0) current += 1;
    else if (i < days.length - 1) break;
  }
  const activePct = days.length ? Math.round((activeDays / days.length) * 100) : 0;
  return { activeDays, longest, current, activePct };
}

function levelColorStyle(level: 0 | 1 | 2 | 3 | 4): React.CSSProperties {
  if (level === 0) return { backgroundColor: 'var(--surface-subtle)' };
  if (level === 1) return { backgroundColor: 'var(--accent)', opacity: 0.28 };
  if (level === 2) return { backgroundColor: 'var(--accent)', opacity: 0.52 };
  if (level === 3) return { backgroundColor: 'var(--accent)', opacity: 0.78 };
  return { backgroundColor: 'var(--accent)', opacity: 1 };
}

function OwnerAvatar({ repo }: { repo: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--surface-subtle)] font-mono text-[9px] font-bold text-[var(--accent)] uppercase">
        {(repo[0] || 'G').toUpperCase()}
      </span>
    );
  }
  return (
    <img
      src={repoOwnerAvatar(repo)}
      alt=""
      aria-hidden="true"
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-5 w-5 shrink-0 rounded-full border border-[var(--border-strong)] object-cover"
    />
  );
}

export function GitHubOpenSource() {
  const { data } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const tabsId = useId();

  const githubSocial = data.socials.find(
    (s) => /github/i.test(s.label) || /github\.com/i.test(s.href)
  );
  const username = extractGitHubUsername(githubSocial?.href);
  const allPrsUrl = `https://github.com/pulls?q=is%3Apr+author%3A${encodeURIComponent(username)}`;
  const profileUrl = `https://github.com/${encodeURIComponent(username)}`;

  const [activeTab, setActiveTab] = useState<'github' | 'opensource'>('github');
  const [prFilter, setPrFilter] = useState<'all' | 'merged' | 'open'>('all');
  const [stats, setStats] = useState<GitHubProfileStats>(FALLBACK_STATS);
  const [contributions, setContributions] = useState<ContributionDay[]>([]);
  const [totalContributions, setTotalContributions] = useState<number>(509);
  const [prs, setPrs] = useState<PullRequestItem[]>(FALLBACK_PRS);
  const [repos, setRepos] = useState<RepoCard[]>([]);
  const [langStats, setLangStats] = useState<Array<{ lang: string; count: number; pct: number }>>([]);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const [liveStatus, setLiveStatus] = useState<'idle' | 'loading' | 'live'>('idle');

  useEffect(() => {
    const cacheKey = `${CACHE_KEY_PREFIX}${username}`;
    try {
      const raw = sessionStorage.getItem(cacheKey);
      if (raw) {
        const cached = JSON.parse(raw);
        if (Date.now() - cached.ts < CACHE_TTL_MS) {
          if (cached.stats) setStats(cached.stats);
          if (cached.contributions?.length) setContributions(cached.contributions);
          if (typeof cached.totalContributions === 'number') {
            setTotalContributions(cached.totalContributions);
          }
          if (cached.prs?.length) setPrs(cached.prs);
          if (cached.repos?.length) setRepos(cached.repos);
          if (cached.langStats?.length) setLangStats(cached.langStats);
          setLiveStatus('live');
          return undefined;
        }
      }
    } catch {
      // Ignore storage failures
    }

    const controller = new AbortController();
    setLiveStatus('loading');

    Promise.allSettled([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        signal: controller.signal,
      }).then((r) => (r.ok ? r.json() : null)),
      fetch(
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
        { signal: controller.signal }
      ).then((r) => (r.ok ? r.json() : null)),
      fetch(
        `https://api.github.com/search/issues?q=author:${encodeURIComponent(username)}+type:pr+is:merged&per_page=8&sort=updated`,
        { signal: controller.signal }
      ).then((r) => (r.ok ? r.json() : null)),
      fetch(
        `https://api.github.com/search/issues?q=author:${encodeURIComponent(username)}+type:pr&per_page=10&sort=updated`,
        { signal: controller.signal }
      ).then((r) => (r.ok ? r.json() : null)),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=40&sort=pushed&type=owner`,
        { signal: controller.signal }
      ).then((r) => (r.ok ? r.json() : null)),
    ]).then(([userRes, contribRes, mergedRes, allPrRes, reposRes]) => {
      if (controller.signal.aborted) return;

      const userData = userRes.status === 'fulfilled' ? userRes.value : null;
      const contribData = contribRes.status === 'fulfilled' ? contribRes.value : null;
      const mergedData = mergedRes.status === 'fulfilled' ? mergedRes.value : null;
      const allPrData = allPrRes.status === 'fulfilled' ? allPrRes.value : null;
      const reposData = reposRes.status === 'fulfilled' ? reposRes.value : null;

      const nextStats: GitHubProfileStats = {
        publicRepos: userData?.public_repos ?? FALLBACK_STATS.publicRepos,
        followers: userData?.followers ?? FALLBACK_STATS.followers,
        totalPRs: allPrData?.total_count ?? FALLBACK_STATS.totalPRs,
        mergedPRs: mergedData?.total_count ?? FALLBACK_STATS.mergedPRs,
      };
      setStats(nextStats);

      let nextContribs: ContributionDay[] = [];
      let nextTotal = 509;
      if (Array.isArray(contribData?.contributions)) {
        nextContribs = contribData.contributions.map((d: ContributionDay) => ({
          date: d.date,
          count: Number(d.count) || 0,
          level: Math.min(4, Math.max(0, Number(d.level) || 0)) as 0 | 1 | 2 | 3 | 4,
        }));
        nextTotal =
          contribData?.total?.lastYear ??
          nextContribs.reduce((sum, d) => sum + d.count, 0);
        setContributions(nextContribs);
        setTotalContributions(nextTotal);
      }

      const mapIssue = (item: any, forcedState?: 'merged' | 'open'): PullRequestItem | null => {
        if (!item?.html_url || !item?.title) return null;
        const repo = String(item.repository_url || '').replace('https://api.github.com/repos/', '');
        const isMerged = forcedState === 'merged' || Boolean(item.pull_request?.merged_at);
        const state: 'merged' | 'open' = isMerged ? 'merged' : 'open';
        return {
          id: `${repo}-${item.number}`,
          title: String(item.title),
          repo: repo || `${username}/repo`,
          number: Number(item.number) || 0,
          state,
          url: String(item.html_url),
          date: String(item.closed_at || item.updated_at || item.created_at || ''),
        };
      };

      const seen = new Set<string>();
      const nextPrs: PullRequestItem[] = [];
      if (Array.isArray(mergedData?.items)) {
        for (const it of mergedData.items) {
          const mapped = mapIssue(it, 'merged');
          if (mapped && !seen.has(mapped.id)) {
            seen.add(mapped.id);
            nextPrs.push(mapped);
          }
        }
      }
      if (Array.isArray(allPrData?.items)) {
        for (const it of allPrData.items) {
          if (it.state !== 'open') continue;
          const mapped = mapIssue(it, 'open');
          if (mapped && !seen.has(mapped.id)) {
            seen.add(mapped.id);
            nextPrs.push(mapped);
          }
        }
      }
      if (nextPrs.length) setPrs(nextPrs.slice(0, 12));

      let nextRepos: RepoCard[] = [];
      let nextLangs: Array<{ lang: string; count: number; pct: number }> = [];
      if (Array.isArray(reposData)) {
        const ownRepos = reposData.filter((r: any) => !r.fork);
        nextRepos = ownRepos
          .sort((a: any, b: any) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
          .slice(0, 4)
          .map((r: any) => ({
            name: String(r.name),
            description: String(r.description || 'Active engineering repository on GitHub.'),
            language: String(r.language || 'Code'),
            stars: Number(r.stargazers_count) || 0,
            forks: Number(r.forks_count) || 0,
            url: String(r.html_url),
          }));
        setRepos(nextRepos);

        const counts = new Map<string, number>();
        for (const r of ownRepos) {
          if (!r.language) continue;
          counts.set(r.language, (counts.get(r.language) || 0) + 1);
        }
        const totalWithLang = Array.from(counts.values()).reduce((a, b) => a + b, 0);
        if (totalWithLang > 0) {
          nextLangs = Array.from(counts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([lang, count]) => ({
              lang,
              count,
              pct: Math.max(4, Math.round((count / totalWithLang) * 100)),
            }));
          setLangStats(nextLangs);
        }
      }

      setLiveStatus('live');
      try {
        sessionStorage.setItem(
          cacheKey,
          JSON.stringify({
            ts: Date.now(),
            stats: nextStats,
            contributions: nextContribs,
            totalContributions: nextTotal,
            prs: nextPrs.length ? nextPrs.slice(0, 12) : undefined,
            repos: nextRepos.length ? nextRepos : undefined,
            langStats: nextLangs.length ? nextLangs : undefined,
          })
        );
      } catch {
        // Ignore cache write errors
      }
    });

    return () => controller.abort();
  }, [username]);

  const weeks = useMemo(() => buildHeatmapWeeks(contributions), [contributions]);
  const streaks = useMemo(() => computeStreakStats(contributions), [contributions]);

  const topReposContributed = useMemo(() => {
    const map = new Map<string, { repo: string; count: number; merged: number }>();
    for (const p of prs) {
      const existing = map.get(p.repo) ?? { repo: p.repo, count: 0, merged: 0 };
      existing.count += 1;
      if (p.state === 'merged') existing.merged += 1;
      map.set(p.repo, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count).slice(0, 6);
  }, [prs]);

  const uniqueReposCount = useMemo(() => new Set(prs.map((p) => p.repo)).size, [prs]);

  const filteredPrs = useMemo(() => {
    if (prFilter === 'all') return prs;
    return prs.filter((p) => p.state === prFilter);
  }, [prs, prFilter]);

  const mergedPreviewPrs = useMemo(
    () => prs.filter((p) => p.state === 'merged').slice(0, 4),
    [prs]
  );

  const monthLabels = useMemo(() => {
    const labels: Array<{ idx: number; label: string }> = [];
    let lastMonth = -1;
    weeks.forEach((week, idx) => {
      const first = week.find((d) => d !== null);
      if (!first) return;
      const d = new Date(`${first.date}T00:00:00`);
      const m = d.getMonth();
      if (m !== lastMonth) {
        lastMonth = m;
        labels.push({ idx, label: d.toLocaleDateString('en-US', { month: 'short' }) });
      }
    });
    return labels;
  }, [weeks]);

  const mainTabs: Array<{ id: 'github' | 'opensource'; label: string }> = [
    { id: 'github', label: 'Featured GitHub' },
    { id: 'opensource', label: 'Open Source Contributions' },
  ];

  const handleMainTabKey = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (idx + 1) % mainTabs.length;
    setActiveTab(mainTabs[next].id);
  };

  return (
    <section id="opensource" className="py-14 sm:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* Header */}
        <Reveal className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <span className="block font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
              // Open Source &amp; Activity
            </span>
            <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
              GitHub &amp; Contributions
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="GitHub and Open Source views"
            className="inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-[var(--border-strong)] bg-[var(--surface)] p-1"
            style={{ scrollbarWidth: 'none' }}
          >
            {mainTabs.map((tab, idx) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`${tabsId}-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`${tabsId}-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleMainTabKey(e, idx)}
                  className={`relative shrink-0 cursor-pointer rounded-full px-4 py-2 font-mono text-xs font-medium whitespace-nowrap transition-colors sm:px-5 ${
                    selected
                      ? 'text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="gh-os-tab-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[var(--accent)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <CodeDivider className="mb-10" />

        <AnimatePresence mode="wait">
          {activeTab === 'github' ? (
            <motion.div
              key="github"
              id={`${tabsId}-panel-github`}
              role="tabpanel"
              aria-labelledby={`${tabsId}-github`}
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              {/* Top Stats Strip */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { icon: BookMarked, label: 'Public Repos', value: stats.publicRepos, note: 'Owned & shipped' },
                  { icon: GitPullRequest, label: 'Total Pull Requests', value: `${stats.totalPRs}+`, note: 'Across GitHub' },
                  { icon: GitMerge, label: 'Merged PRs', value: `${stats.mergedPRs}+`, note: 'Reviewed & landed' },
                  { icon: Users, label: 'Followers', value: stats.followers, note: `@${username}` },
                ].map(({ icon: Icon, label, value, note }) => (
                  <div
                    key={label}
                    className="editorial-card flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--accent)]/55"
                  >
                    <div className="flex items-center justify-between text-[var(--muted)]">
                      <span className="font-mono text-[10px] uppercase tracking-wider">{label}</span>
                      <Icon className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="block font-display text-3xl font-bold tabular-nums tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
                        {value}
                      </span>
                      <span className="mt-0.5 block font-mono text-[10px] text-[var(--muted)]">
                        {note}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Contribution Heatmap Bar */}
              <div className="editorial-card overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 sm:p-6">
                <div className="mb-5 flex flex-col justify-between gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--accent)]">
                      <Github className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-display text-base font-bold text-[var(--ink)] sm:text-lg">
                        {totalContributions.toLocaleString()} contributions in the last year
                      </p>
                      <p className="font-mono text-[11px] text-[var(--muted)]">
                        {hoveredDay
                          ? `${hoveredDay.count} contribution${hoveredDay.count === 1 ? '' : 's'} on ${formatShortDate(hoveredDay.date)}`
                          : `${streaks.activeDays} active days (${streaks.activePct}%) · ${streaks.longest}d longest streak`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {streaks.current > 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--accent)]">
                        <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                        {streaks.current}d streak
                      </span>
                    )}
                    <a
                      href={profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      github.com/{username}
                      <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                {/* Scrollable Heatmap Grid with Day Labels */}
                {weeks.length > 0 ? (
                  <div className="overflow-x-auto pb-2" style={{ scrollbarWidth: 'thin' }}>
                    <div className="inline-flex gap-2">
                      {/* Weekday labels */}
                      <div className="flex flex-col justify-between pt-[22px] pb-[2px] pr-1 font-mono text-[9px] text-[var(--muted)]">
                        <span>Mon</span>
                        <span>Wed</span>
                        <span>Fri</span>
                      </div>

                      <div className="inline-flex flex-col gap-2">
                        <div className="relative h-4 font-mono text-[10px] text-[var(--muted)]">
                          {monthLabels.map((m) => (
                            <span
                              key={`${m.label}-${m.idx}`}
                              style={{ left: `${m.idx * 15}px` }}
                              className="absolute top-0 whitespace-nowrap"
                            >
                              {m.label}
                            </span>
                          ))}
                        </div>

                        <div
                          className="flex gap-[3px]"
                          role="img"
                          aria-label={`GitHub contribution graph for ${username} showing ${totalContributions} contributions in the last year`}
                        >
                          {weeks.map((week, wIdx) => (
                            <div key={wIdx} className="flex flex-col gap-[3px]">
                              {week.map((day, dIdx) =>
                                day ? (
                                  <button
                                    key={day.date}
                                    type="button"
                                    onMouseEnter={() => setHoveredDay(day)}
                                    onMouseLeave={() => setHoveredDay(null)}
                                    onFocus={() => setHoveredDay(day)}
                                    onBlur={() => setHoveredDay(null)}
                                    aria-label={`${day.count} contributions on ${day.date}`}
                                    style={levelColorStyle(day.level)}
                                    className="h-[12px] w-[12px] cursor-pointer rounded-[3px] border border-transparent transition-transform hover:scale-125 hover:border-[var(--ink)]"
                                  />
                                ) : (
                                  <span key={`empty-${wIdx}-${dIdx}`} className="h-[12px] w-[12px]" aria-hidden="true" />
                                )
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] font-mono text-xs text-[var(--muted)]">
                    {liveStatus === 'loading'
                      ? 'Loading live contribution graph from GitHub...'
                      : 'Contribution graph unavailable right now — view directly on GitHub.'}
                  </div>
                )}

                {/* Language Distribution Bar + Legend */}
                <div className="mt-4 flex flex-col justify-between gap-4 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center">
                  {langStats.length > 0 ? (
                    <div className="flex flex-1 flex-col gap-2 sm:max-w-md">
                      <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                        {langStats.map((item) => (
                          <span
                            key={item.lang}
                            title={`${item.lang} (${item.pct}%)`}
                            style={{
                              width: `${item.pct}%`,
                              backgroundColor: LANG_COLORS[item.lang] || 'var(--accent)',
                            }}
                            className="h-full"
                          />
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] text-[var(--muted)]">
                        {langStats.map((item) => (
                          <span key={item.lang} className="inline-flex items-center gap-1">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: LANG_COLORS[item.lang] || 'var(--accent)' }}
                            />
                            {item.lang} {item.pct}%
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <span className="font-mono text-[11px] text-[var(--muted)]">
                      {liveStatus === 'live' ? 'Synced live from GitHub' : 'Snapshot · syncing live...'}
                    </span>
                  )}

                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--muted)]">
                    <span>Less</span>
                    {([0, 1, 2, 3, 4] as const).map((lvl) => (
                      <span
                        key={lvl}
                        style={levelColorStyle(lvl)}
                        className="inline-block h-[11px] w-[11px] rounded-[2px]"
                      />
                    ))}
                    <span>More</span>
                  </div>
                </div>
              </div>

              {/* Balanced 2-Column Command Split: Top Repos + Recent Merged PRs */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Recent Merged PRs Highlight Feed */}
                <div className="editorial-card flex flex-col justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 sm:p-6 lg:col-span-6">
                  <div>
                    <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
                      <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-[var(--accent)] uppercase">
                        <GitMerge className="h-4 w-4" aria-hidden="true" />
                        Top Merged PRs
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('opensource')}
                        className="cursor-pointer font-mono text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent)]"
                      >
                        View all ({stats.totalPRs}+) →
                      </button>
                    </div>

                    <div className="divide-y divide-[var(--border)]">
                      {mergedPreviewPrs.map((pr) => (
                        <a
                          key={pr.id}
                          href={pr.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-start justify-between gap-3 py-3.5 transition-colors hover:text-[var(--accent)]"
                        >
                          <div className="flex min-w-0 items-start gap-3">
                            <OwnerAvatar repo={pr.repo} />
                            <div className="min-w-0">
                              <p className="truncate font-mono text-[10px] text-[var(--muted)]">
                                {pr.repo} · #{pr.number}
                              </p>
                              <p className="mt-0.5 line-clamp-1 font-display text-sm font-semibold text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                                {pr.title}
                              </p>
                            </div>
                          </div>
                          <ArrowUpRight
                            className="mt-1 h-4 w-4 shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                            aria-hidden="true"
                          />
                        </a>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab('opensource')}
                      className="cursor-pointer font-mono text-xs font-medium text-[var(--accent)] underline underline-offset-4 transition-opacity hover:opacity-80"
                    >
                      Open Source Contributions Tab →
                    </button>
                    <KineticPill
                      label="All PRs on GitHub"
                      href={allPrsUrl}
                      external
                      variant="outline"
                      icon={<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
                      className="px-5 py-2 text-[11px] font-semibold"
                    />
                  </div>
                </div>

                {/* Top Owned Repositories */}
                <div className="editorial-card flex flex-col justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 sm:p-6 lg:col-span-6">
                  <div>
                    <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
                      <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-[var(--accent)] uppercase">
                        <BookMarked className="h-4 w-4" aria-hidden="true" />
                        Featured Repositories
                      </span>
                      <a
                        href={`${profileUrl}?tab=repositories`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent)]"
                      >
                        {stats.publicRepos} repos ↗
                      </a>
                    </div>

                    {repos.length > 0 ? (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {repos.map((repo) => (
                          <a
                            key={repo.name}
                            href={repo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex flex-col justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/55"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate font-display text-sm font-bold text-[var(--ink)] group-hover:text-[var(--accent)]">
                                  {repo.name}
                                </span>
                                <ArrowUpRight
                                  className="h-3.5 w-3.5 shrink-0 text-[var(--muted)] group-hover:text-[var(--accent)]"
                                  aria-hidden="true"
                                />
                              </div>
                              <p className="line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                                {repo.description}
                              </p>
                            </div>

                            <div className="flex items-center gap-3 font-mono text-[10px] text-[var(--muted)]">
                              <span className="inline-flex items-center gap-1">
                                <span
                                  className="h-2 w-2 rounded-full"
                                  style={{ backgroundColor: LANG_COLORS[repo.language] || 'var(--accent)' }}
                                />
                                {repo.language}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Star className="h-3 w-3" aria-hidden="true" />
                                {repo.stars}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <GitFork className="h-3 w-3" aria-hidden="true" />
                                {repo.forks}
                              </span>
                            </div>
                          </a>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {topReposContributed.slice(0, 4).map((r) => (
                          <a
                            key={r.repo}
                            href={`https://github.com/${r.repo}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex flex-col justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 transition-colors hover:border-[var(--accent)]/55"
                          >
                            <div className="flex items-center gap-2">
                              <OwnerAvatar repo={r.repo} />
                              <span className="truncate font-display text-sm font-bold text-[var(--ink)] group-hover:text-[var(--accent)]">
                                {r.repo.split('/')[1] || r.repo}
                              </span>
                            </div>
                            <span className="font-mono text-[11px] text-[var(--muted)]">
                              {r.count} PR{r.count > 1 ? 's' : ''} · {r.merged} merged
                            </span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="opensource"
              id={`${tabsId}-panel-opensource`}
              role="tabpanel"
              aria-labelledby={`${tabsId}-opensource`}
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              {/* Open Source Summary + Link to All PRs */}
              <div className="editorial-card flex flex-col justify-between gap-6 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 lg:flex-row lg:items-center">
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <p className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
                      Total PRs
                    </p>
                    <p className="font-display text-3xl font-bold tabular-nums text-[var(--ink)]">
                      {stats.totalPRs}+
                    </p>
                  </div>
                  <div className="h-10 w-px bg-[var(--border-strong)]" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
                      Merged
                    </p>
                    <p className="font-display text-3xl font-bold tabular-nums text-[var(--accent)]">
                      {stats.mergedPRs}+
                    </p>
                  </div>
                  <div className="h-10 w-px bg-[var(--border-strong)]" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
                      External Repos
                    </p>
                    <p className="font-display text-3xl font-bold tabular-nums text-[var(--ink)]">
                      {uniqueReposCount}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {(['all', 'merged', 'open'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setPrFilter(status)}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium capitalize transition-colors ${
                        prFilter === status
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}

                  <KineticPill
                    label="View All PRs"
                    href={allPrsUrl}
                    external
                    variant="accent"
                    icon={<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
                    className="px-6 py-2.5 text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Top Contributed Repositories Strip */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="mr-1 font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
                  Top Repos:
                </span>
                {topReposContributed.map((item) => (
                  <a
                    key={item.repo}
                    href={`https://github.com/${item.repo}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <OwnerAvatar repo={item.repo} />
                    <span>{item.repo}</span>
                    <span className="rounded-full bg-[var(--bg)] px-1.5 py-0.5 text-[10px] text-[var(--accent)]">
                      {item.count}
                    </span>
                  </a>
                ))}
              </div>

              {/* Top Pull Requests Grid */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredPrs.map((pr, idx) => {
                  const isMerged = pr.state === 'merged';
                  const repoUrl = `https://github.com/${pr.repo}`;
                  return (
                    <motion.article
                      key={pr.id}
                      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.28,
                        delay: Math.min(idx * 0.03, 0.24),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="editorial-card group relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 pl-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]/60"
                    >
                      {/* Crisp vertical status rail */}
                      <span
                        aria-hidden="true"
                        style={{
                          backgroundColor: isMerged ? 'var(--pr-merged-ink)' : 'var(--accent)',
                        }}
                        className="absolute inset-y-4 left-0 w-[3px] rounded-r-full opacity-80"
                      />

                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <a
                            href={repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-[70%] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] py-1 pr-3 pl-1.5 font-mono text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            <OwnerAvatar repo={pr.repo} />
                            <span className="truncate">{pr.repo}</span>
                          </a>

                          <span
                            style={
                              isMerged
                                ? {
                                    backgroundColor: 'var(--pr-merged-bg)',
                                    borderColor: 'var(--pr-merged-border)',
                                    color: 'var(--pr-merged-ink)',
                                  }
                                : undefined
                            }
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide ${
                              isMerged
                                ? ''
                                : 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                            }`}
                          >
                            {isMerged ? (
                              <GitMerge className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <GitPullRequest className="h-3 w-3" aria-hidden="true" />
                            )}
                            {isMerged ? 'Merged' : 'Open'} · #{pr.number}
                          </span>
                        </div>

                        <a
                          href={pr.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block font-display text-base font-bold leading-snug text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]"
                        >
                          {pr.title}
                        </a>
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 font-mono text-[11px] text-[var(--muted)]">
                        <span>{formatShortDate(pr.date)}</span>
                        <a
                          href={pr.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                        >
                          Inspect PR
                          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        </a>
                      </div>
                    </motion.article>
                  );
                })}
              </div>

              <div className="flex justify-center pt-2">
                <KineticPill
                  label={`See All ${stats.totalPRs}+ Pull Requests on GitHub`}
                  href={allPrsUrl}
                  external
                  variant="outline"
                  icon={<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
                  className="px-7 py-3 text-xs font-semibold"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

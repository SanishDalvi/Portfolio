import { useEffect, useLayoutEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import DepthCarousel from './components/DepthCarousel';
import { CodeDivider } from './components/CodeDivider';
import { SkillsAndStats } from './components/SkillsAndStats';
import { GitHubOpenSource } from './components/GitHubOpenSource';
import { Projects } from './components/Projects';
import { VSCodeExtensions } from './components/VSCodeExtensions';
import { CapabilitiesAccordion } from './components/CapabilitiesAccordion';
import { Process } from './components/Process';
import { MilestonesSlider } from './components/MilestonesSlider';
import { Footer } from './components/Footer';
import { ResumeModal } from './components/ResumeModal';
import { SimpleCursor } from './components/SimpleCursor';
import { AdminPanel } from './components/AdminPanel';
import { ScrollProgressBar } from './components/ScrollProgressBar';

function checkIsAdminRoute() {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hash === '#admin' ||
    window.location.pathname === '/admin' ||
    new URLSearchParams(window.location.search).get('admin') === '1'
  );
}

function PortfolioShell({
  theme,
  onToggleTheme,
}: {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}) {
  const { data, dbStatus } = usePortfolio();
  const [resumeOpen, setResumeOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const [minDelayDone, setMinDelayDone] = useState(() => Boolean(prefersReduced));
  const [timedOut, setTimedOut] = useState(false);
  const [loadPct, setLoadPct] = useState(() => (prefersReduced ? 100 : 0));

  const isReady = (dbStatus !== 'loading' && minDelayDone) || timedOut;

  // Always start at top (Main ID Hero) rather than restoring mid-page scroll or section hashes like #milestones
  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const resetToHero = () => {
      if (window.location.hash && window.location.hash !== '#admin') {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      }
      window.scrollTo(0, 0);
    };
    resetToHero();
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) resetToHero();
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  useEffect(() => {
    if (prefersReduced) {
      setMinDelayDone(true);
      setLoadPct(100);
      return undefined;
    }
    const start = performance.now();
    const duration = 680;
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setLoadPct(Math.round(eased * 100));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const minTimer = window.setTimeout(() => setMinDelayDone(true), 700);
    const maxTimer = window.setTimeout(() => {
      setLoadPct(100);
      setTimedOut(true);
    }, 1700);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [prefersReduced]);

  useLayoutEffect(() => {
    if (isReady) {
      window.scrollTo(0, 0);
    }
  }, [isReady]);

  return (
    <div className="relative min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* Subtle fixed architectural grid & ambient glow so surfaces feel rich, not flat */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="bg-architectural-grid absolute inset-0 opacity-100 [mask-image:radial-gradient(ellipse_90%_75%_at_50%_20%,#000_25%,transparent_100%)]" />
        <div className="absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,var(--glow)_0%,transparent_70%)] opacity-45 blur-3xl" />
        <div className="absolute top-[42%] -left-48 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,var(--glow)_0%,transparent_70%)] opacity-25 blur-3xl" />
      </div>
      {/* Cinematic Intro Curtain while portfolio initializes */}
      <AnimatePresence>
        {!isReady && (
          <motion.div
            key="intro-curtain"
            initial={{ opacity: 1, y: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : {
                    y: '-100%',
                    transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] },
                  }
            }
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--bg)] px-6 py-8 select-none sm:px-12 sm:py-10"
            aria-label="Loading portfolio"
          >
            <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.22em] text-[var(--muted)] uppercase">
              <span>// {data.brand.location}</span>
              <span className="text-[var(--accent)]">PORTFOLIO</span>
            </div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center text-center"
            >
              <div className="overflow-hidden">
                <motion.span
                  initial={prefersReduced ? false : { y: '100%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
                  className="block font-display text-5xl font-bold tracking-[-0.045em] text-[var(--ink)] uppercase sm:text-7xl"
                >
                  {data.brand.wordmark}
                </motion.span>
              </div>
              <span className="mt-3 font-mono text-[11px] tracking-[0.24em] text-[var(--accent)] uppercase">
                AI/ML · Open Source · Systems
              </span>
            </motion.div>

            <div className="space-y-3">
              <div className="flex items-end justify-between font-mono">
                <span className="text-[11px] tracking-[0.18em] text-[var(--muted)] uppercase">
                  Loading experience
                </span>
                <span className="font-display text-3xl font-bold tabular-nums tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
                  {String(loadPct).padStart(2, '0')}
                  <span className="text-base text-[var(--accent)]">%</span>
                </span>
              </div>
              <div className="h-[2px] w-full overflow-hidden bg-[var(--border-strong)]">
                <motion.div
                  style={{ scaleX: loadPct / 100, transformOrigin: 'left center' }}
                  className="h-full w-full bg-[var(--accent)]"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll-driven top progress indicator */}
      {isReady && <ScrollProgressBar />}

      {/* Clean small colored circle cursor + arrow on links & project previews */}
      <SimpleCursor />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[var(--accent-ink)]"
      >
        Skip to main content
      </a>

      {isReady && (
        <>
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <Navbar
              theme={theme}
              onToggleTheme={onToggleTheme}
              onOpenResume={() => setResumeOpen(true)}
            />
          </motion.div>

          <motion.main
            id="main-content"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="relative z-10"
          >
            <Hero theme={theme} />

            {/* DepthCarousel photo stack after Hero/Lanyard (hideable from Admin Studio) */}
            {data.sections.gallery.visible && (
              <section id="gallery" className="py-16 sm:py-24">
                <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end"
                  >
                    <div>
                      <span className="mb-2 block font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
                        {data.sections.gallery.eyebrow}
                      </span>
                      <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
                        {data.sections.gallery.headline}
                      </h2>
                    </div>
                    <span className="font-mono text-xs tracking-wider text-[var(--muted)] uppercase">
                      01 — {String(data.galleryItems.length).padStart(2, '0')} GALLERY HIGHLIGHTS
                    </span>
                  </motion.div>
                  <CodeDivider className="mb-10" />
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="relative h-[440px] w-full sm:h-[500px]"
                  >
                    <DepthCarousel
                      items={data.galleryItems}
                      cardWidth={280}
                      cardHeight={360}
                      radius={16}
                      tint={theme === 'dark' ? '#05060a' : '#0f172a'}
                      depth={200}
                      spread={68}
                      tilt={18}
                      tiltDirection="right"
                      perspective={1400}
                      visibleCards={4}
                      falloff={0.2}
                      blur={6}
                      autoplay
                      loop
                    />
                  </motion.div>
                </div>
              </section>
            )}

            <SkillsAndStats onOpenResume={() => setResumeOpen(true)} />
            <Projects />
            <VSCodeExtensions />
            <GitHubOpenSource />
            <CapabilitiesAccordion />
            <Process />
            <MilestonesSlider />
          </motion.main>

          <Footer />

          <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
        </>
      )}
    </div>
  );
}

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('sanish-theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [isAdmin, setIsAdmin] = useState<boolean>(() => checkIsAdminRoute());

  useEffect(() => {
    const syncRoute = () => setIsAdmin(checkIsAdminRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', theme);
    }
    try {
      localStorage.setItem('sanish-theme', theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'sanish-theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const exitAdmin = () => {
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname || '/');
    } else if (window.location.pathname === '/admin' || window.location.search.includes('admin=1')) {
      window.history.replaceState(null, '', '/');
    }
    setIsAdmin(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <PortfolioProvider>
        {isAdmin ? (
          <AdminPanel theme={theme} onToggleTheme={toggleTheme} onExitAdmin={exitAdmin} />
        ) : (
          <PortfolioShell theme={theme} onToggleTheme={toggleTheme} />
        )}
      </PortfolioProvider>
    </MotionConfig>
  );
}

export default App;

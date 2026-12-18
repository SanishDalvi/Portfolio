import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Cloud,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  LogOut,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { ProjectItem } from '../data/portfolio';
import { PORTFOLIO_BUCKET, PORTFOLIO_TABLE, supabase, uploadPortfolioImage } from '../lib/supabase';
import { CodeDivider } from './CodeDivider';

interface AdminPanelProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onExitAdmin: () => void;
}

const STUDIO_SECTIONS = [
  { id: 'studio-hero', label: '01 Hero & ID' },
  { id: 'studio-gallery', label: '02 Visual Reel' },
  { id: 'studio-skills', label: '03 Skills & Stats' },
  { id: 'studio-projects', label: '04 Projects' },
  { id: 'studio-capabilities', label: '05 Capabilities' },
  { id: 'studio-process', label: '06 Process' },
  { id: 'studio-milestones', label: '07 Milestones & Certs' },
  { id: 'studio-footer', label: '08 Footer CTA' },
];

/**
 * Word-like inline single-line input styled seamlessly to blend into live site typography.
 */
function InlineInput({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className = '',
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={`w-full rounded-md border border-transparent bg-transparent px-1.5 py-0.5 transition-colors hover:border-dashed hover:border-[var(--accent)]/55 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none ${className}`}
    />
  );
}

/**
 * Auto-resizing Word-like multi-line textarea blending directly into site paragraphs.
 */
function InlineTextarea({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className = '',
  rows = 2,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  ariaLabel: string;
  className?: string;
  rows?: number;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={`w-full resize-none overflow-hidden rounded-md border border-transparent bg-transparent px-1.5 py-1 transition-colors hover:border-dashed hover:border-[var(--accent)]/55 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none ${className}`}
    />
  );
}

export function AdminPanel({ theme, onToggleTheme, onExitAdmin }: AdminPanelProps) {
  const {
    data,
    updateData,
    resetData,
    pushToCloud,
    syncState,
    syncMessage,
    dbStatus,
    dbError,
  } = usePortfolio();

  const [statusMessage, setStatusMessage] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  // Supabase Auth state
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Quick inline add inputs
  const [uploading, setUploading] = useState(false);
  const [newSkillInputs, setNewSkillInputs] = useState<Record<number, string>>({});
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [newGalleryAlt, setNewGalleryAlt] = useState('');
  const [newTickerText, setNewTickerText] = useState('');

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return undefined;
    }

    supabase.auth.getSession().then(({ data: s }) => {
      setSession(s.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const flash = (msg: string) => {
    setErrorBanner('');
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(''), 3200);
  };

  const flashError = (msg: string) => {
    setErrorBanner(msg);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginError('');
    setSigningIn(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });
    setSigningIn(false);
    if (error) {
      setLoginError(error.message);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const handleImageUpload = async (
    file: File,
    folder: 'id' | 'projects' | 'gallery' | 'capabilities' | 'certificates',
    maxDim: number,
    onSuccess: (publicUrl: string) => void
  ) => {
    setUploading(true);
    try {
      const publicUrl = await uploadPortfolioImage(file, folder, maxDim);
      onSuccess(publicUrl);
      flash('Uploaded image to Supabase Storage & synced ✓');
    } catch (err) {
      flashError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    const [picked] = copy.splice(idx, 1);
    copy.splice(target, 0, picked);
    return copy;
  };

  const inputBoxClass =
    'w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 font-sans text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none';

  // Loading auth
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] font-mono text-xs text-[var(--muted)]">
        Checking Supabase session...
      </div>
    );
  }

  // Missing .env configuration
  if (!supabase) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 font-sans text-[var(--ink)]">
        <div className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-[var(--surface)] p-8 text-center">
          <AlertTriangle className="mx-auto mb-3 h-8 w-8 text-amber-400" />
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em]">
            Supabase Not Connected
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Add <code className="font-mono text-xs text-[var(--accent)]">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono text-xs text-[var(--accent)]">VITE_SUPABASE_ANON_KEY</code>{' '}
            to <code className="font-mono text-xs">.env</code>, then restart{' '}
            <code className="font-mono text-xs">npm run dev</code>.
          </p>
          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2.5 font-display text-xs font-semibold hover:border-[var(--accent)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Site</span>
          </button>
        </div>
      </div>
    );
  }

  // Sign-in gate
  if (!session) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[var(--bg)] px-4 font-sans text-[var(--ink)]">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-1/2 left-1/2 h-[420px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,var(--glow)_0%,transparent_70%)] blur-2xl"
        />
        <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-8 shadow-2xl">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <span className="font-mono text-[11px] font-medium tracking-wider text-[var(--accent)]">
                // Supabase Auth Required
              </span>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.02em]">
                {data.brand.wordmark} Studio Login
              </h1>
            </div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              <Lock className="h-4 w-4" />
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-medium text-[var(--accent)]">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="sanishdalvi@gmail.com"
                className={inputBoxClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-medium text-[var(--accent)]">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className={inputBoxClass}
              />
            </div>

            {loginError && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 font-mono text-xs text-red-400">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 font-display text-sm font-bold text-[var(--accent-ink)] transition-colors hover:bg-[var(--ink)] hover:text-[var(--bg)] disabled:opacity-60"
            >
              <span>{signingIn ? 'Signing in...' : 'Sign In to Word Studio'}</span>
            </button>
          </form>

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 font-mono text-xs text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Portfolio</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] pb-28 font-sans text-[var(--ink)]">
      {/* Sticky Top Control Bar + Word-Style Section Navigator */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-strong)] bg-[var(--bg)]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-1.5 font-display text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Live Site</span>
            </button>
            <div>
              <h1 className="font-display text-sm font-bold tracking-[-0.02em] sm:text-base">
                {data.brand.wordmark}{' '}
                <span className="font-mono text-xs font-medium text-[var(--accent)]">
                  // VISUAL EDITOR
                </span>
              </h1>
              <p className="font-mono text-[10px] text-[var(--muted)]">
                Click any text on the page to edit directly · {session.user.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Sync Status Pill */}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] ${
                syncState === 'error'
                  ? 'border-red-500/40 bg-red-500/10 text-red-400'
                  : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--accent)]'
              }`}
            >
              <Cloud className="h-3.5 w-3.5" />
              <span>
                {uploading
                  ? 'Uploading image...'
                  : syncState === 'saving'
                    ? 'Syncing...'
                    : syncState === 'saved'
                      ? 'Saved to Supabase ✓'
                      : syncState === 'error'
                        ? syncMessage
                        : dbStatus === 'connected'
                          ? 'Supabase Connected'
                          : dbStatus === 'empty'
                            ? 'DB Empty (Syncing...)'
                            : 'Checking DB...'}
              </span>
            </span>

            <button
              type="button"
              onClick={() => void pushToCloud()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-display text-xs font-bold text-[var(--accent-ink)] transition-colors hover:bg-[var(--ink)] hover:text-[var(--bg)]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Save Now</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 font-display text-xs font-semibold hover:border-[var(--accent)]"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all sections to default template data?')) {
                  void resetData();
                  flash('Reset portfolio in Supabase.');
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 font-display text-xs font-semibold text-red-400 hover:border-red-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] hover:border-[var(--accent)]"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              title="Sign Out"
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 font-display text-xs font-semibold text-[var(--muted)] hover:border-red-400 hover:text-red-400"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Section Quick-Jump Ribbon (Pick Any Part Directly) */}
        <div className="border-t border-[var(--border)] bg-[var(--surface)]/70">
          <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto px-4 py-2 sm:px-10">
            <span className="shrink-0 font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
              Jump to:
            </span>
            {STUDIO_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="shrink-0 cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {sec.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Alerts */}
      <div className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-10">
        {(errorBanner || dbError) && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-400">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                {errorBanner || `Supabase notice (${PORTFOLIO_TABLE} / ${PORTFOLIO_BUCKET}): ${dbError}`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner('')}
              className="cursor-pointer font-display font-bold"
            >
              ×
            </button>
          </div>
        )}

        {statusMessage && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-2.5 font-mono text-xs text-[var(--accent)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* FULL LIVE-MIRROR WORD CANVAS: Scroll, pick any section, edit inline! */}
      {/* ===================================================================== */}
      <main className="mx-auto max-w-[1440px] space-y-24 px-4 pt-6 sm:px-10">
        {/* ------------------------------------------------------------------- */}
        {/* 01 HERO & ID CARD                                                   */}
        {/* ------------------------------------------------------------------- */}
        <section id="studio-hero" className="scroll-mt-32">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)]">
              // 01 HERO, BRAND &amp; 3D ID PASS
            </span>
            <span className="font-mono text-[11px] text-[var(--muted)]">
              Click any text below to edit directly
            </span>
          </div>

          <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-10">
            {/* Top Metadata Row */}
            <div className="mb-6 grid grid-cols-1 items-center gap-4 md:grid-cols-12">
              <div className="md:col-span-6">
                <InlineInput
                  value={data.brand.roleEyebrow}
                  onChange={(val) =>
                    updateData((prev) => ({ ...prev, brand: { ...prev.brand, roleEyebrow: val } }))
                  }
                  ariaLabel="Hero role eyebrow"
                  className="font-display text-lg font-semibold tracking-tight text-[var(--ink)] sm:text-xl"
                />
              </div>
              <div className="md:col-span-4">
                <InlineInput
                  value={data.hero.portraitCaption}
                  onChange={(val) =>
                    updateData((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, portraitCaption: val },
                    }))
                  }
                  ariaLabel="Hero top-right caption"
                  className="font-mono text-xs tracking-widest text-[var(--muted)] uppercase"
                />
              </div>
              <div className="md:col-span-2">
                <InlineInput
                  value={data.brand.wordmark}
                  onChange={(val) =>
                    updateData((prev) => ({ ...prev, brand: { ...prev.brand, wordmark: val } }))
                  }
                  ariaLabel="Brand wordmark"
                  className="font-display text-sm font-bold text-[var(--accent)] uppercase md:text-right"
                />
              </div>
            </div>

            {/* Split Hero Body: Left Name + Bio + Contacts | Right 3D ID Card Photo */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-8">
                <div>
                  <span className="mb-1 block font-mono text-[10px] text-[var(--muted)] uppercase">
                    Display Name (wraps onto lines automatically)
                  </span>
                  <InlineInput
                    value={data.brand.fullName}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, fullName: val },
                      }))
                    }
                    ariaLabel="Full display name"
                    className="font-display text-4xl font-bold leading-none tracking-[-0.04em] text-[var(--accent)] uppercase sm:text-6xl"
                  />
                </div>

                <div>
                  <span className="mb-1 block font-mono text-[10px] text-[var(--muted)] uppercase">
                    Intro Bio
                  </span>
                  <InlineTextarea
                    value={data.hero.intro}
                    onChange={(val) =>
                      updateData((prev) => ({ ...prev, hero: { ...prev.hero, intro: val } }))
                    }
                    ariaLabel="Hero bio paragraph"
                    className="text-sm leading-[1.7] text-[var(--ink-secondary)] sm:text-base"
                  />
                </div>

                {/* Direct Contact + Social Profiles */}
                <div className="grid grid-cols-1 gap-6 border-t border-[var(--border)] pt-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="w-4 font-mono text-xs font-bold text-[var(--accent)]">E</span>
                      <InlineInput
                        value={data.brand.email}
                        onChange={(val) =>
                          updateData((prev) => ({ ...prev, brand: { ...prev.brand, email: val } }))
                        }
                        ariaLabel="Email"
                        className="font-display text-sm font-semibold"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-4 font-mono text-xs font-bold text-[var(--accent)]">T</span>
                      <InlineInput
                        value={data.brand.phone}
                        onChange={(val) =>
                          updateData((prev) => ({ ...prev, brand: { ...prev.brand, phone: val } }))
                        }
                        ariaLabel="Phone"
                        className="font-display text-sm font-semibold"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-4 font-mono text-xs font-bold text-[var(--accent)]">L</span>
                      <InlineInput
                        value={data.brand.location}
                        onChange={(val) =>
                          updateData((prev) => ({
                            ...prev,
                            brand: { ...prev.brand, location: val },
                          }))
                        }
                        ariaLabel="Short location"
                        className="font-display text-sm text-[var(--ink-secondary)]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-[var(--muted)] uppercase">
                        Social Links (Hero &amp; Footer)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            socials: [
                              ...prev.socials,
                              { label: 'New Link', href: 'https://', handle: 'handle' },
                            ],
                          }))
                        }
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                      >
                        <Plus className="h-3 w-3" /> Add Link
                      </button>
                    </div>
                    {data.socials.map((soc, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <span className="font-mono text-xs text-[var(--accent)]">/</span>
                        <InlineInput
                          value={soc.label}
                          onChange={(val) =>
                            updateData((prev) => ({
                              ...prev,
                              socials: prev.socials.map((s, i) =>
                                i === idx ? { ...s, label: val } : s
                              ),
                            }))
                          }
                          ariaLabel="Social label"
                          className="max-w-[100px] font-mono text-xs font-semibold"
                        />
                        <InlineInput
                          value={soc.href}
                          onChange={(val) =>
                            updateData((prev) => ({
                              ...prev,
                              socials: prev.socials.map((s, i) =>
                                i === idx ? { ...s, href: val } : s
                              ),
                            }))
                          }
                          ariaLabel="Social URL"
                          className="font-mono text-[11px] text-[var(--muted)]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateData((prev) => ({
                              ...prev,
                              socials: prev.socials.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove social link"
                          className="cursor-pointer text-red-400 hover:opacity-80"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Compact 3D ID Card Photo & Handle Box */}
              <div className="flex flex-col justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] p-5 lg:col-span-4">
                <div>
                  <span className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                    // 3D ID Pass Photo
                  </span>
                  <div className="mt-3 flex items-start gap-4">
                    {data.hero.idPhoto ? (
                      <img
                        src={data.hero.idPhoto}
                        alt="ID Pass Portrait"
                        className="block h-auto w-24 shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)]"
                      />
                    ) : (
                      <div className="flex h-28 w-24 shrink-0 items-center justify-center rounded-lg border border-dashed border-[var(--border-strong)] font-mono text-[10px] text-[var(--muted)]">
                        No Photo
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-2">
                      <span className="block font-mono text-[10px] text-[var(--muted)] uppercase">
                        ID Handle
                      </span>
                      <InlineInput
                        value={data.hero.idHandle}
                        onChange={(val) =>
                          updateData((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, idHandle: val },
                          }))
                        }
                        ariaLabel="ID Card Handle"
                        className="font-mono text-xs font-semibold"
                      />
                      <div className="flex flex-wrap gap-2 pt-1">
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 font-display text-[11px] font-bold text-[var(--accent-ink)]">
                          <Upload className="h-3 w-3" />
                          <span>Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                void handleImageUpload(f, 'id', 1400, (url) =>
                                  updateData((prev) => ({
                                    ...prev,
                                    hero: { ...prev.hero, idPhoto: url },
                                  }))
                                );
                              }
                            }}
                          />
                        </label>
                        {data.hero.idPhoto && (
                          <button
                            type="button"
                            onClick={() =>
                              updateData((prev) => ({
                                ...prev,
                                hero: { ...prev.hero, idPhoto: '' },
                              }))
                            }
                            className="cursor-pointer font-mono text-[11px] text-red-400 hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 border-t border-[var(--border)] pt-3">
                  <span className="mb-1 block font-mono text-[10px] text-[var(--muted)]">
                    OR PASTE IMAGE URL
                  </span>
                  <input
                    type="text"
                    value={data.hero.idPhoto}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, idPhoto: e.target.value },
                      }))
                    }
                    placeholder="/id-portrait.png or https://..."
                    className={inputBoxClass}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <CodeDivider />

        {/* ------------------------------------------------------------------- */}
        {/* 02 VISUAL REEL (DepthCarousel Snapshots & Builds)                   */}
        {/* ------------------------------------------------------------------- */}
        <section id="studio-gallery" className="scroll-mt-32">
          <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl flex-1 space-y-2">
              <InlineInput
                value={data.sections.gallery.eyebrow}
                onChange={(val) =>
                  updateData((prev) => ({
                    ...prev,
                    sections: { ...prev.sections, gallery: { ...prev.sections.gallery, eyebrow: val } },
                  }))
                }
                ariaLabel="Gallery eyebrow"
                className="font-mono text-xs font-medium tracking-wider text-[var(--accent)]"
              />
              <InlineInput
                value={data.sections.gallery.headline}
                onChange={(val) =>
                  updateData((prev) => ({
                    ...prev,
                    sections: { ...prev.sections, gallery: { ...prev.sections.gallery, headline: val } },
                  }))
                }
                ariaLabel="Gallery headline"
                className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    sections: {
                      ...prev.sections,
                      gallery: {
                        ...prev.sections.gallery,
                        visible: !prev.sections.gallery.visible,
                      },
                    },
                  }))
                }
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 font-display text-xs font-bold transition-colors ${
                  data.sections.gallery.visible
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]'
                }`}
              >
                {data.sections.gallery.visible ? (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Visible on Live Site (Click to Hide)</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Hidden on Live Site (Click to Unhide)</span>
                  </>
                )}
              </button>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 font-display text-xs font-bold text-[var(--accent-ink)]">
                <Plus className="h-3.5 w-3.5" />
                <span>Upload Snapshot Card</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      void handleImageUpload(f, 'gallery', 1100, (url) =>
                        updateData((prev) => ({
                          ...prev,
                          galleryItems: [
                            ...prev.galleryItems,
                            { image: url, alt: f.name.replace(/\.[^.]+$/, '') },
                          ],
                        }))
                      );
                    }
                  }}
                />
              </label>
            </div>
          </div>

          {!data.sections.gallery.visible && (
            <div className="mb-5 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 font-mono text-xs text-[var(--muted)]">
              This <strong className="text-[var(--ink)]">Snapshots &amp; Builds</strong> section is currently hidden on your public site. Add images whenever you&apos;re ready and click <strong className="text-[var(--accent)]">Unhide</strong> above.
            </div>
          )}

          {/* Optional Paste URL row for Gallery */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newGalleryUrl.trim()) return;
              updateData((prev) => ({
                ...prev,
                galleryItems: [
                  ...prev.galleryItems,
                  { image: newGalleryUrl.trim(), alt: newGalleryAlt.trim() || 'Snapshot' },
                ],
              }));
              setNewGalleryUrl('');
              setNewGalleryAlt('');
              flash('Snapshot added ✓');
            }}
            className="mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-3"
          >
            <input
              value={newGalleryUrl}
              onChange={(e) => setNewGalleryUrl(e.target.value)}
              placeholder="Or paste snapshot image URL..."
              className="min-w-[220px] flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-sans text-xs focus:border-[var(--accent)] focus:outline-none"
            />
            <input
              value={newGalleryAlt}
              onChange={(e) => setNewGalleryAlt(e.target.value)}
              placeholder="Caption..."
              className="w-48 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-sans text-xs focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-1.5 font-display text-xs font-semibold hover:border-[var(--accent)]"
            >
              <Plus className="h-3.5 w-3.5" /> Add URL
            </button>
          </form>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {data.galleryItems.map((item, idx) => (
              <div
                key={`${item.image.slice(0, 20)}-${idx}`}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-2.5"
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  className="aspect-[4/5] w-full rounded-lg object-cover"
                />
                <div className="mt-2 space-y-1.5">
                  <InlineInput
                    value={item.alt}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        galleryItems: prev.galleryItems.map((g, i) =>
                          i === idx ? { ...g, alt: val } : g
                        ),
                      }))
                    }
                    ariaLabel="Gallery caption"
                    className="font-sans text-xs text-[var(--ink-secondary)]"
                  />
                  <div className="flex items-center justify-between pt-0.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            galleryItems: moveItem(prev.galleryItems, idx, -1),
                          }))
                        }
                        aria-label="Move left"
                        className="cursor-pointer rounded p-1 text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            galleryItems: moveItem(prev.galleryItems, idx, 1),
                          }))
                        }
                        aria-label="Move right"
                        className="cursor-pointer rounded p-1 text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        <ArrowUp className="h-3 w-3 rotate-90" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          galleryItems: prev.galleryItems.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Delete snapshot"
                      className="cursor-pointer p-1 text-red-400 hover:opacity-80"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <CodeDivider />

        {/* ------------------------------------------------------------------- */}
        {/* 03 SKILLS & COUNTER STATS                                           */}
        {/* ------------------------------------------------------------------- */}
        <section id="studio-skills" className="scroll-mt-32">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <InlineInput
              value={data.sections.skills.eyebrow}
              onChange={(val) =>
                updateData((prev) => ({
                  ...prev,
                  sections: { ...prev.sections, skills: { ...prev.sections.skills, eyebrow: val } },
                }))
              }
              ariaLabel="Skills eyebrow"
              className="max-w-xs font-mono text-xs font-medium tracking-wider text-[var(--accent)]"
            />
            <button
              type="button"
              onClick={() =>
                updateData((prev) => ({
                  ...prev,
                  skillColumns: [
                    ...prev.skillColumns,
                    { category: 'New Category', items: ['Skill 1', 'Skill 2'] },
                  ],
                }))
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 font-display text-xs font-bold text-[var(--accent-ink)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Skill Category</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Skill Columns */}
            <div className="space-y-6 lg:col-span-6">
              {data.skillColumns.map((col, cIdx) => (
                <div
                  key={cIdx}
                  className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-5"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <InlineInput
                      value={col.category}
                      onChange={(val) =>
                        updateData((prev) => ({
                          ...prev,
                          skillColumns: prev.skillColumns.map((c, i) =>
                            i === cIdx ? { ...c, category: val } : c
                          ),
                        }))
                      }
                      ariaLabel="Skill category"
                      className="font-display text-lg font-bold tracking-[-0.02em]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          skillColumns: prev.skillColumns.filter((_, i) => i !== cIdx),
                        }))
                      }
                      aria-label="Delete skill category"
                      className="shrink-0 cursor-pointer text-red-400 hover:opacity-80"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {col.items.map((skill, sIdx) => (
                      <div
                        key={sIdx}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1"
                      >
                        <input
                          type="text"
                          value={skill}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              skillColumns: prev.skillColumns.map((c, i) =>
                                i === cIdx
                                  ? {
                                      ...c,
                                      items: c.items.map((it, j) =>
                                        j === sIdx ? e.target.value : it
                                      ),
                                    }
                                  : c
                              ),
                            }))
                          }
                          style={{ width: `${Math.max(4, skill.length + 1)}ch` }}
                          className="bg-transparent font-sans text-xs font-medium text-[var(--ink-secondary)] focus:text-[var(--ink)] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateData((prev) => ({
                              ...prev,
                              skillColumns: prev.skillColumns.map((c, i) =>
                                i === cIdx
                                  ? { ...c, items: c.items.filter((_, j) => j !== sIdx) }
                                  : c
                              ),
                            }))
                          }
                          aria-label="Remove skill"
                          className="cursor-pointer text-[var(--muted)] hover:text-red-400"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <input
                      value={newSkillInputs[cIdx] || ''}
                      onChange={(e) =>
                        setNewSkillInputs({ ...newSkillInputs, [cIdx]: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const val = (newSkillInputs[cIdx] || '').trim();
                          if (!val) return;
                          updateData((prev) => ({
                            ...prev,
                            skillColumns: prev.skillColumns.map((c, i) =>
                              i === cIdx ? { ...c, items: [...c.items, val] } : c
                            ),
                          }));
                          setNewSkillInputs({ ...newSkillInputs, [cIdx]: '' });
                        }
                      }}
                      placeholder="+ Type skill & press Enter..."
                      className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-sans text-xs focus:border-[var(--accent)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = (newSkillInputs[cIdx] || '').trim();
                        if (!val) return;
                        updateData((prev) => ({
                          ...prev,
                          skillColumns: prev.skillColumns.map((c, i) =>
                            i === cIdx ? { ...c, items: [...c.items, val] } : c
                          ),
                        }));
                        setNewSkillInputs({ ...newSkillInputs, [cIdx]: '' });
                      }}
                      className="cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1 font-mono text-[11px] hover:border-[var(--accent)]"
                    >
                      Add
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Right: Statement + Resume Pill Label */}
            <div className="flex flex-col justify-center space-y-6 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 lg:col-span-6">
              <div>
                <span className="mb-1 block font-mono text-[10px] text-[var(--muted)] uppercase">
                  Engineering Statement
                </span>
                <InlineTextarea
                  value={data.statement}
                  onChange={(val) => updateData((prev) => ({ ...prev, statement: val }))}
                  ariaLabel="Engineering statement"
                  rows={4}
                  className="font-display text-xl font-medium leading-[1.55] tracking-[-0.02em]"
                />
              </div>

              <div>
                <span className="mb-1.5 block font-mono text-[10px] text-[var(--muted)] uppercase">
                  Resume Button Text
                </span>
                <div className="inline-block rounded-full bg-[var(--accent)] px-6 py-2.5">
                  <input
                    type="text"
                    value={data.sections.skills.resumeLabel}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          skills: { ...prev.sections.skills, resumeLabel: e.target.value },
                        },
                      }))
                    }
                    className="w-32 bg-transparent text-center font-display text-sm font-bold text-[var(--accent-ink)] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Stat Strip */}
          <div className="mt-10">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-xs text-[var(--muted)] uppercase">
                Metrics &amp; Counter Strip
              </span>
              <button
                type="button"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    stats: [...prev.stats, { value: 100, suffix: '+', label: 'New Metric' }],
                  }))
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] hover:border-[var(--accent)]"
              >
                <Plus className="h-3 w-3" /> Add Stat
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.stats.map((stat, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <InlineInput
                      value={
                        stat.displayText !== undefined
                          ? stat.displayText
                          : `${stat.prefix ?? ''}${stat.value ?? ''}${stat.suffix ?? ''}`
                      }
                      onChange={(raw) =>
                        updateData((prev) => ({
                          ...prev,
                          stats: prev.stats.map((s, i) => {
                            if (i !== idx) return s;
                            const numMatch = raw.match(/^([^\d]*)(\d+)(.*)$/);
                            if (numMatch && !raw.includes('.')) {
                              return {
                                ...s,
                                displayText: undefined,
                                prefix: numMatch[1] || undefined,
                                value: parseInt(numMatch[2], 10),
                                suffix: numMatch[3] || undefined,
                              };
                            }
                            return { ...s, value: null, displayText: raw };
                          }),
                        }))
                      }
                      ariaLabel="Stat value"
                      className="font-display text-3xl font-bold tracking-[-0.03em]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          stats: prev.stats.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Delete stat"
                      className="cursor-pointer p-1 text-red-400 hover:opacity-80"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <InlineInput
                    value={stat.label}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        stats: prev.stats.map((s, i) => (i === idx ? { ...s, label: val } : s)),
                      }))
                    }
                    ariaLabel="Stat label"
                    className="mt-1 font-mono text-xs text-[var(--accent)]"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        <CodeDivider />

        {/* ------------------------------------------------------------------- */}
        {/* 04 EXPLORE WORK — FEATURED PROJECTS                                 */}
        {/* ------------------------------------------------------------------- */}
        <section id="studio-projects" className="scroll-mt-32">
          <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-3xl flex-1 space-y-2">
              <InlineInput
                value={data.sections.projects.eyebrow}
                onChange={(val) =>
                  updateData((prev) => ({
                    ...prev,
                    sections: { ...prev.sections, projects: { ...prev.sections.projects, eyebrow: val } },
                  }))
                }
                ariaLabel="Projects eyebrow"
                className="font-mono text-xs font-medium tracking-wider text-[var(--accent)]"
              />
              <InlineInput
                value={data.sections.projects.headline}
                onChange={(val) =>
                  updateData((prev) => ({
                    ...prev,
                    sections: { ...prev.sections, projects: { ...prev.sections.projects, headline: val } },
                  }))
                }
                ariaLabel="Projects headline"
                className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                const newProj: ProjectItem = {
                  id: `proj-${Date.now()}`,
                  index: String(data.projects.length + 1).padStart(2, '0'),
                  title: 'New Project Title',
                  subtitle: 'Featured Build',
                  summary: 'Describe your pipeline, architecture, and measurable outcome...',
                  tags: ['Python', 'ML'],
                  visualType: 'gridmind',
                  metricBadge: 'New Release',
                };
                updateData((prev) => ({ ...prev, projects: [newProj, ...prev.projects] }));
                flash('Added new project card at top — click fields to edit ✓');
              }}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 font-display text-xs font-bold text-[var(--accent-ink)]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Project Card</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {data.projects.map((p, idx) => (
              <article
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 sm:p-6"
              >
                <div>
                  {/* Compact Image Slot (in natural ratio) + Direct Actions */}
                  <div className="mb-5 flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                    <div className="flex items-center gap-3.5">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.title}
                          className="block h-auto w-24 shrink-0 rounded-lg border border-[var(--border-strong)]"
                        />
                      ) : (
                        <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg border border-dashed border-[var(--border-strong)] font-mono text-[10px] text-[var(--muted)]">
                          SVG Visual
                        </div>
                      )}
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 font-display text-[11px] font-bold text-[var(--accent-ink)]">
                            <Upload className="h-3 w-3" />
                            <span>{p.image ? 'Replace Photo' : 'Upload Photo'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  void handleImageUpload(f, 'projects', 1400, (url) =>
                                    updateData((prev) => ({
                                      ...prev,
                                      projects: prev.projects.map((item) =>
                                        item.id === p.id ? { ...item, image: url } : item
                                      ),
                                    }))
                                  );
                                }
                              }}
                            />
                          </label>
                          {p.image && (
                            <button
                              type="button"
                              onClick={() =>
                                updateData((prev) => ({
                                  ...prev,
                                  projects: prev.projects.map((item) =>
                                    item.id === p.id ? { ...item, image: undefined } : item
                                  ),
                                }))
                              }
                              className="cursor-pointer font-mono text-[11px] text-red-400 hover:underline"
                            >
                              Use SVG Fallback
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={p.image || ''}
                          onChange={(e) =>
                            updateData((prev) => ({
                              ...prev,
                              projects: prev.projects.map((item) =>
                                item.id === p.id
                                  ? { ...item, image: e.target.value || undefined }
                                  : item
                              ),
                            }))
                          }
                          placeholder="Or paste image URL..."
                          className="w-full rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[10px] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            projects: moveItem(prev.projects, idx, -1),
                          }))
                        }
                        aria-label="Move project up"
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] hover:border-[var(--accent)]"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            projects: moveItem(prev.projects, idx, 1),
                          }))
                        }
                        aria-label="Move project down"
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] hover:border-[var(--accent)]"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            projects: prev.projects.filter((item) => item.id !== p.id),
                          }))
                        }
                        aria-label="Delete project"
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-red-500/30 text-red-400 hover:border-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Subtitle + Metric Badge */}
                  <div className="mb-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <InlineInput
                      value={p.subtitle}
                      onChange={(val) =>
                        updateData((prev) => ({
                          ...prev,
                          projects: prev.projects.map((item) =>
                            item.id === p.id ? { ...item, subtitle: val } : item
                          ),
                        }))
                      }
                      ariaLabel="Project subtitle"
                      placeholder="Subtitle"
                      className="font-mono text-xs text-[var(--muted)]"
                    />
                    <InlineInput
                      value={p.metricBadge}
                      onChange={(val) =>
                        updateData((prev) => ({
                          ...prev,
                          projects: prev.projects.map((item) =>
                            item.id === p.id ? { ...item, metricBadge: val } : item
                          ),
                        }))
                      }
                      ariaLabel="Metric badge"
                      placeholder="Metric badge"
                      className="font-mono text-xs font-medium text-[var(--accent)] sm:text-right"
                    />
                  </div>

                  {/* Project Title */}
                  <InlineInput
                    value={p.title}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        projects: prev.projects.map((item) =>
                          item.id === p.id ? { ...item, title: val } : item
                        ),
                      }))
                    }
                    ariaLabel="Project title"
                    className="mb-2 font-display text-2xl font-bold tracking-[-0.02em]"
                  />

                  {/* Summary */}
                  <InlineTextarea
                    value={p.summary}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        projects: prev.projects.map((item) =>
                          item.id === p.id ? { ...item, summary: val } : item
                        ),
                      }))
                    }
                    ariaLabel="Project summary"
                    rows={3}
                    className="mb-4 text-sm leading-[1.7] text-[var(--ink-secondary)]"
                  />
                </div>

                {/* Tags & URLs */}
                <div className="space-y-2.5 border-t border-[var(--border)] pt-3">
                  <div>
                    <span className="mb-1 block font-mono text-[10px] text-[var(--muted)] uppercase">
                      Tags (comma-separated)
                    </span>
                    <InlineInput
                      value={p.tags.join(', ')}
                      onChange={(val) =>
                        updateData((prev) => ({
                          ...prev,
                          projects: prev.projects.map((item) =>
                            item.id === p.id
                              ? {
                                  ...item,
                                  tags: val
                                    .split(',')
                                    .map((t) => t.trim())
                                    .filter(Boolean),
                                }
                              : item
                          ),
                        }))
                      }
                      ariaLabel="Project tags"
                      className="font-mono text-xs text-[var(--accent)]"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <InlineInput
                      value={p.liveUrl || ''}
                      onChange={(val) =>
                        updateData((prev) => ({
                          ...prev,
                          projects: prev.projects.map((item) =>
                            item.id === p.id ? { ...item, liveUrl: val || undefined } : item
                          ),
                        }))
                      }
                      placeholder="Live Demo URL..."
                      ariaLabel="Live Demo URL"
                      className="font-mono text-[11px] text-[var(--ink-secondary)]"
                    />
                    <InlineInput
                      value={p.githubUrl || ''}
                      onChange={(val) =>
                        updateData((prev) => ({
                          ...prev,
                          projects: prev.projects.map((item) =>
                            item.id === p.id ? { ...item, githubUrl: val || undefined } : item
                          ),
                        }))
                      }
                      placeholder="GitHub Repo URL..."
                      ariaLabel="GitHub URL"
                      className="font-mono text-[11px] text-[var(--ink-secondary)]"
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Bottom Projects CTA Editor */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4">
            <span className="font-mono text-xs text-[var(--muted)]">Bottom Button:</span>
            <InlineInput
              value={data.sections.projects.ctaLabel}
              onChange={(val) =>
                updateData((prev) => ({
                  ...prev,
                  sections: { ...prev.sections, projects: { ...prev.sections.projects, ctaLabel: val } },
                }))
              }
              ariaLabel="Projects CTA label"
              className="max-w-[200px] font-display text-xs font-bold text-[var(--accent)]"
            />
            <InlineInput
              value={data.sections.projects.ctaUrl}
              onChange={(val) =>
                updateData((prev) => ({
                  ...prev,
                  sections: { ...prev.sections, projects: { ...prev.sections.projects, ctaUrl: val } },
                }))
              }
              ariaLabel="Projects CTA URL"
              className="max-w-sm font-mono text-xs text-[var(--ink-secondary)]"
            />
          </div>
        </section>

        <CodeDivider />

        {/* ------------------------------------------------------------------- */}
        {/* 05 CAPABILITIES ("WHAT I BUILD & BRING TO A TEAM" + LEFT PHOTO!)    */}
        {/* ------------------------------------------------------------------- */}
        <section id="studio-capabilities" className="scroll-mt-32">
          <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-3xl flex-1 space-y-2">
              <InlineInput
                value={data.sections.capabilities.eyebrow}
                onChange={(val) =>
                  updateData((prev) => ({
                    ...prev,
                    sections: {
                      ...prev.sections,
                      capabilities: { ...prev.sections.capabilities, eyebrow: val },
                    },
                  }))
                }
                ariaLabel="Capabilities eyebrow"
                className="font-mono text-xs font-medium tracking-wider text-[var(--accent)]"
              />
              <InlineInput
                value={data.sections.capabilities.headline}
                onChange={(val) =>
                  updateData((prev) => ({
                    ...prev,
                    sections: {
                      ...prev.sections,
                      capabilities: { ...prev.sections.capabilities, headline: val },
                    },
                  }))
                }
                ariaLabel="Capabilities headline"
                className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl"
              />
            </div>

            <div className="flex items-center gap-3">
              <InlineInput
                value={data.sections.capabilities.sideBadge}
                onChange={(val) =>
                  updateData((prev) => ({
                    ...prev,
                    sections: {
                      ...prev.sections,
                      capabilities: { ...prev.sections.capabilities, sideBadge: val },
                    },
                  }))
                }
                ariaLabel="Capabilities side badge"
                className="max-w-[220px] font-mono text-xs text-[var(--muted)] uppercase"
              />
              <button
                type="button"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    capabilities: [
                      ...prev.capabilities,
                      {
                        index: String(prev.capabilities.length + 1).padStart(2, '0'),
                        title: 'New Capability Area',
                        description: 'Describe what you build and bring to an engineering team.',
                        highlights: ['Skill 1', 'Skill 2'],
                      },
                    ],
                  }))
                }
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 font-display text-xs font-bold text-[var(--accent-ink)]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Discipline</span>
              </button>
            </div>
          </div>

          {/* 2-Column Mirror: Left Side Panel Photo Editor | Right Capabilities Rows */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* LEFT SIDE PANEL PHOTO EDITOR */}
            <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                  // Left Side Panel Photo
                </span>
                {data.sections.capabilities.sidePhoto && (
                  <button
                    type="button"
                    onClick={() =>
                      updateData((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          capabilities: { ...prev.sections.capabilities, sidePhoto: '' },
                        },
                      }))
                    }
                    className="cursor-pointer font-mono text-[11px] text-red-400 hover:underline"
                  >
                    Remove Photo (Show Code Blueprint)
                  </button>
                )}
              </div>

              {data.sections.capabilities.sidePhoto ? (
                <div className="mb-4 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg)]">
                  <img
                    src={data.sections.capabilities.sidePhoto}
                    alt={data.sections.capabilities.sidePhotoCaption || 'Capabilities panel photo'}
                    className="block h-auto w-full"
                  />
                </div>
              ) : (
                <div className="mb-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg)] px-6 py-10 text-center">
                  <ImagePlus className="mb-2 h-7 w-7 text-[var(--accent)]" />
                  <p className="font-display text-sm font-semibold text-[var(--ink)]">
                    Add Photo to Left Side Panel
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[var(--muted)]">
                    Currently showing the animated code blueprint. Upload a photo below to feature it here!
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2.5 font-display text-xs font-bold text-[var(--accent-ink)]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>
                    {data.sections.capabilities.sidePhoto
                      ? 'Replace Left Panel Photo'
                      : 'Upload Photo to Left Panel'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        void handleImageUpload(f, 'capabilities', 1200, (url) =>
                          updateData((prev) => ({
                            ...prev,
                            sections: {
                              ...prev.sections,
                              capabilities: { ...prev.sections.capabilities, sidePhoto: url },
                            },
                          }))
                        );
                      }
                    }}
                  />
                </label>

                <input
                  type="text"
                  value={data.sections.capabilities.sidePhoto}
                  onChange={(e) =>
                    updateData((prev) => ({
                      ...prev,
                      sections: {
                        ...prev.sections,
                        capabilities: { ...prev.sections.capabilities, sidePhoto: e.target.value },
                      },
                    }))
                  }
                  placeholder="Or paste photo URL..."
                  className={inputBoxClass}
                />

                <div>
                  <span className="mb-1 block font-mono text-[10px] text-[var(--muted)] uppercase">
                    Photo Caption (shown under left panel photo)
                  </span>
                  <InlineInput
                    value={data.sections.capabilities.sidePhotoCaption}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          capabilities: { ...prev.sections.capabilities, sidePhotoCaption: val },
                        },
                      }))
                    }
                    placeholder="Caption..."
                    ariaLabel="Left side panel photo caption"
                    className="font-mono text-xs text-[var(--ink-secondary)]"
                  />
                </div>
              </div>
            </div>

            {/* RIGHT CAPABILITIES ACCORDION ITEMS */}
            <div className="space-y-4 lg:col-span-7">
              {data.capabilities.map((cap, idx) => (
                <div
                  key={`${cap.index}-${idx}`}
                  className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-5"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex flex-1 items-center gap-2">
                      <InlineInput
                        value={cap.index}
                        onChange={(val) =>
                          updateData((prev) => ({
                            ...prev,
                            capabilities: prev.capabilities.map((c, i) =>
                              i === idx ? { ...c, index: val } : c
                            ),
                          }))
                        }
                        ariaLabel="Capability index"
                        className="max-w-[52px] font-mono text-sm font-semibold text-[var(--accent)]"
                      />
                      <InlineInput
                        value={cap.title}
                        onChange={(val) =>
                          updateData((prev) => ({
                            ...prev,
                            capabilities: prev.capabilities.map((c, i) =>
                              i === idx ? { ...c, title: val } : c
                            ),
                          }))
                        }
                        ariaLabel="Capability title"
                        className="font-display text-lg font-bold tracking-[-0.02em]"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            capabilities: moveItem(prev.capabilities, idx, -1),
                          }))
                        }
                        className="cursor-pointer p-1 text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            capabilities: moveItem(prev.capabilities, idx, 1),
                          }))
                        }
                        className="cursor-pointer p-1 text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            capabilities: prev.capabilities.filter((_, i) => i !== idx),
                          }))
                        }
                        className="cursor-pointer p-1 text-red-400 hover:opacity-80"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <InlineTextarea
                    value={cap.description}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        capabilities: prev.capabilities.map((c, i) =>
                          i === idx ? { ...c, description: val } : c
                        ),
                      }))
                    }
                    ariaLabel="Capability description"
                    className="mb-3 text-sm leading-[1.7] text-[var(--ink-secondary)]"
                  />

                  <InlineInput
                    value={cap.highlights.join(', ')}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        capabilities: prev.capabilities.map((c, i) =>
                          i === idx
                            ? {
                                ...c,
                                highlights: val
                                  .split(',')
                                  .map((h) => h.trim())
                                  .filter(Boolean),
                              }
                            : c
                        ),
                      }))
                    }
                    placeholder="Highlights (comma-separated)..."
                    ariaLabel="Capability highlights"
                    className="font-mono text-xs text-[var(--accent)]"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        <CodeDivider />

        {/* ------------------------------------------------------------------- */}
        {/* 06 PROCESS — ENGINEERING WORKFLOW                                   */}
        {/* ------------------------------------------------------------------- */}
        <section id="studio-process" className="scroll-mt-32">
          <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-3xl flex-1 space-y-2">
              <InlineInput
                value={data.sections.process.eyebrow}
                onChange={(val) =>
                  updateData((prev) => ({
                    ...prev,
                    sections: { ...prev.sections, process: { ...prev.sections.process, eyebrow: val } },
                  }))
                }
                ariaLabel="Process eyebrow"
                className="font-mono text-xs font-medium tracking-wider text-[var(--accent)]"
              />
              <InlineInput
                value={data.sections.process.headline}
                onChange={(val) =>
                  updateData((prev) => ({
                    ...prev,
                    sections: { ...prev.sections, process: { ...prev.sections.process, headline: val } },
                  }))
                }
                ariaLabel="Process headline"
                className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                updateData((prev) => ({
                  ...prev,
                  processSteps: [
                    ...prev.processSteps,
                    {
                      number: String(prev.processSteps.length + 1).padStart(2, '0'),
                      title: 'New Phase',
                      description: 'Describe this engineering workflow phase...',
                    },
                  ],
                }))
              }
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 font-display text-xs font-bold text-[var(--accent-ink)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Workflow Phase</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {data.processSteps.map((step, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-6"
              >
                <div className="mb-4 flex items-start justify-between">
                  <InlineInput
                    value={step.number}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        processSteps: prev.processSteps.map((s, i) =>
                          i === idx ? { ...s, number: val } : s
                        ),
                      }))
                    }
                    ariaLabel="Step number"
                    className="max-w-[90px] font-display text-5xl font-bold leading-none text-[var(--accent)]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateData((prev) => ({
                        ...prev,
                        processSteps: prev.processSteps.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Delete step"
                    className="cursor-pointer p-1 text-red-400 hover:opacity-80"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <InlineInput
                  value={step.title}
                  onChange={(val) =>
                    updateData((prev) => ({
                      ...prev,
                      processSteps: prev.processSteps.map((s, i) =>
                        i === idx ? { ...s, title: val } : s
                      ),
                    }))
                  }
                  ariaLabel="Step title"
                  className="mb-2 font-display text-xl font-bold"
                />
                <InlineTextarea
                  value={step.description}
                  onChange={(val) =>
                    updateData((prev) => ({
                      ...prev,
                      processSteps: prev.processSteps.map((s, i) =>
                        i === idx ? { ...s, description: val } : s
                      ),
                    }))
                  }
                  ariaLabel="Step description"
                  rows={3}
                  className="text-sm leading-[1.7] text-[var(--ink-secondary)]"
                />
              </div>
            ))}
          </div>
        </section>

        <CodeDivider />

        {/* ------------------------------------------------------------------- */}
        {/* 07 MILESTONES, CERTIFICATIONS & TICKER                              */}
        {/* ------------------------------------------------------------------- */}
        <section id="studio-milestones" className="scroll-mt-32">
          <div className="mb-8 space-y-2">
            <InlineInput
              value={data.sections.milestones.eyebrow}
              onChange={(val) =>
                updateData((prev) => ({
                  ...prev,
                  sections: {
                    ...prev.sections,
                    milestones: { ...prev.sections.milestones, eyebrow: val },
                  },
                }))
              }
              ariaLabel="Milestones eyebrow"
              className="font-mono text-xs font-medium tracking-wider text-[var(--accent)]"
            />
            <InlineInput
              value={data.sections.milestones.headline}
              onChange={(val) =>
                updateData((prev) => ({
                  ...prev,
                  sections: {
                    ...prev.sections,
                    milestones: { ...prev.sections.milestones, headline: val },
                  },
                }))
              }
              ariaLabel="Milestones headline"
              className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl"
            />
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Milestones Column */}
            <div className="space-y-4 lg:col-span-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">
                  Leadership &amp; Hackathons ({data.milestones.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    updateData((prev) => ({
                      ...prev,
                      milestones: [
                        {
                          id: `mile-${Date.now()}`,
                          index: String(prev.milestones.length + 1).padStart(2, '0'),
                          category: 'Achievement',
                          period: '2026',
                          title: 'New Milestone Title',
                          organization: 'Organization / Event',
                          summary: 'Describe impact and recognition...',
                          metrics: ['Highlight 1'],
                        },
                        ...prev.milestones,
                      ],
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-display text-xs font-bold text-[var(--accent-ink)]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Milestone
                </button>
              </div>

              {data.milestones.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-5"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex flex-1 gap-2">
                      <InlineInput
                        value={m.category}
                        onChange={(val) =>
                          updateData((prev) => ({
                            ...prev,
                            milestones: prev.milestones.map((item) =>
                              item.id === m.id ? { ...item, category: val } : item
                            ),
                          }))
                        }
                        ariaLabel="Milestone category"
                        className="font-display text-xs font-semibold text-[var(--accent)] uppercase"
                      />
                      <InlineInput
                        value={m.period}
                        onChange={(val) =>
                          updateData((prev) => ({
                            ...prev,
                            milestones: prev.milestones.map((item) =>
                              item.id === m.id ? { ...item, period: val } : item
                            ),
                          }))
                        }
                        ariaLabel="Milestone period"
                        className="max-w-[140px] text-right font-mono text-xs text-[var(--muted)]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          milestones: prev.milestones.filter((item) => item.id !== m.id),
                        }))
                      }
                      aria-label="Delete milestone"
                      className="cursor-pointer p-1 text-red-400 hover:opacity-80"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <InlineInput
                    value={m.title}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        milestones: prev.milestones.map((item) =>
                          item.id === m.id ? { ...item, title: val } : item
                        ),
                      }))
                    }
                    ariaLabel="Milestone title"
                    className="font-display text-lg font-bold"
                  />
                  <InlineInput
                    value={m.organization}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        milestones: prev.milestones.map((item) =>
                          item.id === m.id ? { ...item, organization: val } : item
                        ),
                      }))
                    }
                    ariaLabel="Milestone organization"
                    className="mb-2 font-display text-sm font-semibold text-[var(--accent)]"
                  />
                  <InlineTextarea
                    value={m.summary}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        milestones: prev.milestones.map((item) =>
                          item.id === m.id ? { ...item, summary: val } : item
                        ),
                      }))
                    }
                    ariaLabel="Milestone summary"
                    className="mb-2 text-xs leading-relaxed text-[var(--ink-secondary)]"
                  />
                  <InlineInput
                    value={m.metrics.join(', ')}
                    onChange={(val) =>
                      updateData((prev) => ({
                        ...prev,
                        milestones: prev.milestones.map((item) =>
                          item.id === m.id
                            ? {
                                ...item,
                                metrics: val
                                  .split(',')
                                  .map((t) => t.trim())
                                  .filter(Boolean),
                              }
                            : item
                        ),
                      }))
                    }
                    placeholder="Metrics (comma-separated)..."
                    ariaLabel="Milestone metrics"
                    className="mb-3 font-mono text-[11px] text-[var(--muted)]"
                  />

                  <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-3">
                    {m.image && (
                      <img
                        src={m.image}
                        alt={m.title}
                        className="block h-auto w-20 shrink-0 rounded border border-[var(--border-strong)]"
                      />
                    )}
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1 font-display text-[11px] font-semibold hover:border-[var(--accent)]">
                      <Upload className="h-3 w-3" />
                      <span>{m.image ? 'Replace Photo' : '+ Photo / Award'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            void handleImageUpload(f, 'certificates', 1400, (url) =>
                              updateData((prev) => ({
                                ...prev,
                                milestones: prev.milestones.map((item) =>
                                  item.id === m.id ? { ...item, image: url } : item
                                ),
                              }))
                            );
                          }
                        }}
                      />
                    </label>
                    {m.image && (
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            milestones: prev.milestones.map((item) =>
                              item.id === m.id ? { ...item, image: undefined } : item
                            ),
                          }))
                        }
                        className="cursor-pointer font-mono text-[11px] text-red-400 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Certifications Column */}
            <div className="space-y-4 lg:col-span-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">
                  Certifications ({data.certifications.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    updateData((prev) => ({
                      ...prev,
                      certifications: [
                        {
                          id: `cert-${Date.now()}`,
                          title: 'New Certification Name',
                          issuer: 'Issuer',
                          year: '2026',
                        },
                        ...prev.certifications,
                      ],
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-display text-xs font-bold text-[var(--accent-ink)]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Certificate
                </button>
              </div>

              {data.certifications.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <InlineInput
                      value={c.title}
                      onChange={(val) =>
                        updateData((prev) => ({
                          ...prev,
                          certifications: prev.certifications.map((item) =>
                            item.id === c.id ? { ...item, title: val } : item
                          ),
                        }))
                      }
                      ariaLabel="Certification title"
                      className="font-display text-base font-bold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          certifications: prev.certifications.filter((item) => item.id !== c.id),
                        }))
                      }
                      aria-label="Delete certificate"
                      className="cursor-pointer p-1 text-red-400 hover:opacity-80"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <InlineInput
                      value={c.issuer}
                      onChange={(val) =>
                        updateData((prev) => ({
                          ...prev,
                          certifications: prev.certifications.map((item) =>
                            item.id === c.id ? { ...item, issuer: val } : item
                          ),
                        }))
                      }
                      ariaLabel="Issuer"
                      className="font-mono text-xs text-[var(--accent)]"
                    />
                    <InlineInput
                      value={c.year}
                      onChange={(val) =>
                        updateData((prev) => ({
                          ...prev,
                          certifications: prev.certifications.map((item) =>
                            item.id === c.id ? { ...item, year: val } : item
                          ),
                        }))
                      }
                      ariaLabel="Year"
                      className="font-mono text-xs text-[var(--muted)]"
                    />
                    <InlineInput
                      value={c.credentialUrl || ''}
                      onChange={(val) =>
                        updateData((prev) => ({
                          ...prev,
                          certifications: prev.certifications.map((item) =>
                            item.id === c.id ? { ...item, credentialUrl: val || undefined } : item
                          ),
                        }))
                      }
                      placeholder="Verify URL..."
                      ariaLabel="Credential URL"
                      className="font-mono text-[11px] text-[var(--ink-secondary)]"
                    />
                  </div>

                  {/* Certificate Image Upload / Preview */}
                  <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-3">
                    {c.image && (
                      <img
                        src={c.image}
                        alt={c.title}
                        className="block h-auto w-24 shrink-0 rounded border border-[var(--border-strong)]"
                      />
                    )}
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 font-display text-[11px] font-bold text-[var(--accent-ink)]">
                        <Upload className="h-3 w-3" />
                        <span>{c.image ? 'Replace Certificate' : 'Upload Certificate'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              void handleImageUpload(f, 'certificates', 1400, (url) =>
                                updateData((prev) => ({
                                  ...prev,
                                  certifications: prev.certifications.map((item) =>
                                    item.id === c.id ? { ...item, image: url } : item
                                  ),
                                }))
                              );
                            }
                          }}
                        />
                      </label>
                      <input
                        type="text"
                        value={c.image || ''}
                        onChange={(e) =>
                          updateData((prev) => ({
                            ...prev,
                            certifications: prev.certifications.map((item) =>
                              item.id === c.id
                                ? { ...item, image: e.target.value || undefined }
                                : item
                            ),
                          }))
                        }
                        placeholder="Or paste certificate image URL..."
                        className="min-w-[160px] flex-1 rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px] focus:border-[var(--accent)] focus:outline-none"
                      />
                      {c.image && (
                        <button
                          type="button"
                          onClick={() =>
                            updateData((prev) => ({
                              ...prev,
                              certifications: prev.certifications.map((item) =>
                                item.id === c.id ? { ...item, image: undefined } : item
                              ),
                            }))
                          }
                          className="cursor-pointer font-mono text-[11px] text-red-400 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Ticker Strip */}
              <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4">
                <span className="mb-2 block font-mono text-xs font-semibold text-[var(--accent)]">
                  // Scrolling Badge Ticker
                </span>
                <div className="mb-3 flex flex-wrap gap-2">
                  {data.tickerItems.map((badge, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px]"
                    >
                      <input
                        type="text"
                        value={badge}
                        onChange={(e) =>
                          updateData((prev) => ({
                            ...prev,
                            tickerItems: prev.tickerItems.map((t, i) =>
                              i === idx ? e.target.value : t
                            ),
                          }))
                        }
                        style={{ width: `${Math.max(4, badge.length + 1)}ch` }}
                        className="bg-transparent uppercase focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            tickerItems: prev.tickerItems.filter((_, i) => i !== idx),
                          }))
                        }
                        className="cursor-pointer text-[var(--muted)] hover:text-red-400"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={newTickerText}
                    onChange={(e) => setNewTickerText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (!newTickerText.trim()) return;
                        updateData((prev) => ({
                          ...prev,
                          tickerItems: [...prev.tickerItems, newTickerText.trim().toUpperCase()],
                        }));
                        setNewTickerText('');
                      }
                    }}
                    placeholder="+ Add badge text..."
                    className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs focus:border-[var(--accent)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newTickerText.trim()) return;
                      updateData((prev) => ({
                        ...prev,
                        tickerItems: [...prev.tickerItems, newTickerText.trim().toUpperCase()],
                      }));
                      setNewTickerText('');
                    }}
                    className="cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-1.5 font-display text-xs font-semibold hover:border-[var(--accent)]"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <CodeDivider />

        {/* ------------------------------------------------------------------- */}
        {/* 08 FOOTER & OVERSIZED CTA                                           */}
        {/* ------------------------------------------------------------------- */}
        <section id="studio-footer" className="scroll-mt-32">
          <div className="mb-6 font-mono text-xs font-semibold tracking-wider text-[var(--accent)]">
            // 08 FOOTER CTA &amp; CREDITS
          </div>

          <div className="space-y-6 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-10">
            <InlineInput
              value={data.sections.footer.eyebrow}
              onChange={(val) =>
                updateData((prev) => ({
                  ...prev,
                  sections: { ...prev.sections, footer: { ...prev.sections.footer, eyebrow: val } },
                }))
              }
              ariaLabel="Footer eyebrow"
              className="font-mono text-xs font-medium text-[var(--accent)]"
            />
            <div className="space-y-2">
              <InlineInput
                value={data.sections.footer.ctaLine1}
                onChange={(val) =>
                  updateData((prev) => ({
                    ...prev,
                    sections: { ...prev.sections, footer: { ...prev.sections.footer, ctaLine1: val } },
                  }))
                }
                ariaLabel="Footer CTA line 1"
                className="font-display text-2xl font-bold uppercase sm:text-4xl"
              />
              <div className="flex flex-wrap items-center gap-4">
                <InlineInput
                  value={data.sections.footer.ctaLine2}
                  onChange={(val) =>
                    updateData((prev) => ({
                      ...prev,
                      sections: { ...prev.sections, footer: { ...prev.sections.footer, ctaLine2: val } },
                    }))
                  }
                  ariaLabel="Footer CTA line 2"
                  className="max-w-xl font-display text-2xl font-bold uppercase sm:text-4xl"
                />
                <div className="rounded-full bg-[var(--accent)] px-5 py-2">
                  <input
                    type="text"
                    value={data.sections.footer.ctaButtonLabel}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        sections: {
                          ...prev.sections,
                          footer: { ...prev.sections.footer, ctaButtonLabel: e.target.value },
                        },
                      }))
                    }
                    className="w-28 bg-transparent text-center font-display text-xs font-bold text-[var(--accent-ink)] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-6 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <span className="mb-1 block font-mono text-[10px] text-[var(--muted)] uppercase">
                  Full Location
                </span>
                <InlineInput
                  value={data.brand.fullLocation}
                  onChange={(val) =>
                    updateData((prev) => ({
                      ...prev,
                      brand: { ...prev.brand, fullLocation: val },
                    }))
                  }
                  ariaLabel="Full location"
                  className="font-display text-sm font-semibold"
                />
              </div>
              <div>
                <span className="mb-1 block font-mono text-[10px] text-[var(--muted)] uppercase">
                  Degree / College Tag
                </span>
                <InlineInput
                  value={data.sections.footer.universityTag}
                  onChange={(val) =>
                    updateData((prev) => ({
                      ...prev,
                      sections: {
                        ...prev.sections,
                        footer: { ...prev.sections.footer, universityTag: val },
                      },
                    }))
                  }
                  ariaLabel="University tag"
                  className="font-mono text-xs text-[var(--ink-secondary)]"
                />
              </div>
              <div>
                <span className="mb-1 block font-mono text-[10px] text-[var(--muted)] uppercase">
                  Copyright
                </span>
                <InlineInput
                  value={data.brand.copyright}
                  onChange={(val) =>
                    updateData((prev) => ({
                      ...prev,
                      brand: { ...prev.brand, copyright: val },
                    }))
                  }
                  ariaLabel="Copyright"
                  className="font-mono text-xs text-[var(--muted)]"
                />
              </div>
              <div>
                <span className="mb-1 block font-mono text-[10px] text-[var(--muted)] uppercase">
                  Built With Note
                </span>
                <InlineInput
                  value={data.brand.builtWith}
                  onChange={(val) =>
                    updateData((prev) => ({
                      ...prev,
                      brand: { ...prev.brand, builtWith: val },
                    }))
                  }
                  ariaLabel="Built with text"
                  className="font-mono text-xs text-[var(--muted)]"
                />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  PORTFOLIO_DATA,
  type CapabilityItem,
  type ImageFrame,
  type MilestoneCard,
  type ProcessStep,
  type ProjectItem,
  type SkillColumn,
  type SocialLink,
  type StatItem,
} from '../data/portfolio';
import { PORTFOLIO_TABLE, supabase } from '../lib/supabase';

export interface GalleryPhoto {
  image: string;
  alt: string;
  imageFrame?: ImageFrame;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  credentialUrl?: string;
  image?: string;
}

export interface SectionCopy {
  gallery: {
    eyebrow: string;
    headline: string;
    visible?: boolean;
  };
  skills: {
    eyebrow: string;
    resumeLabel: string;
  };
  projects: {
    eyebrow: string;
    headline: string;
    ctaLabel: string;
    ctaUrl: string;
  };
  capabilities: {
    eyebrow: string;
    headline: string;
    sideBadge: string;
    sidePhoto: string;
    sidePhotoCaption: string;
  };
  process: {
    eyebrow: string;
    headline: string;
    sideBadge: string;
  };
  milestones: {
    eyebrow: string;
    headline: string;
  };
  footer: {
    eyebrow: string;
    ctaLine1: string;
    ctaLine2: string;
    ctaButtonLabel: string;
    universityTag: string;
  };
}

export interface PortfolioState {
  brand: {
    wordmark: string;
    fullName: string;
    roleEyebrow: string;
    location: string;
    fullLocation: string;
    email: string;
    phone: string;
    copyright: string;
    builtWith: string;
  };
  hero: {
    intro: string;
    portraitCaption: string;
    idHandle: string;
    idPhoto: string;
  };
  socials: SocialLink[];
  sections: SectionCopy;
  galleryItems: GalleryPhoto[];
  skillColumns: SkillColumn[];
  statement: string;
  stats: StatItem[];
  projects: ProjectItem[];
  capabilities: CapabilityItem[];
  processSteps: ProcessStep[];
  milestones: MilestoneCard[];
  certifications: CertificationItem[];
  tickerItems: string[];
}

export type SyncState = 'idle' | 'saving' | 'saved' | 'error';

const CONFIG_ROW_ID = 'main';

const DEFAULT_STATE: PortfolioState = {
  brand: {
    wordmark: PORTFOLIO_DATA.brand.wordmark,
    fullName: PORTFOLIO_DATA.brand.fullName,
    roleEyebrow: PORTFOLIO_DATA.brand.roleEyebrow,
    location: PORTFOLIO_DATA.brand.location,
    fullLocation: PORTFOLIO_DATA.brand.fullLocation,
    email: PORTFOLIO_DATA.brand.email,
    phone: PORTFOLIO_DATA.brand.phone,
    copyright: PORTFOLIO_DATA.brand.copyright,
    builtWith: PORTFOLIO_DATA.brand.builtWith,
  },
  hero: {
    intro: PORTFOLIO_DATA.hero.intro,
    portraitCaption: PORTFOLIO_DATA.hero.portraitCaption,
    idHandle: '@SanishDalvi',
    idPhoto: '/id-portrait.png',
  },
  socials: PORTFOLIO_DATA.socials.map((s) => ({ ...s })),
  sections: {
    gallery: {
      eyebrow: '// Visual Reel',
      headline: 'Snapshots & Builds',
      visible: false,
    },
    skills: {
      eyebrow: '// Skills',
      resumeLabel: 'My Resume',
    },
    projects: {
      eyebrow: PORTFOLIO_DATA.projects.eyebrow,
      headline: PORTFOLIO_DATA.projects.headline,
      ctaLabel: 'View More on GitHub',
      ctaUrl: 'https://github.com/SanishDalvi',
    },
    capabilities: {
      eyebrow: PORTFOLIO_DATA.capabilities.eyebrow,
      headline: PORTFOLIO_DATA.capabilities.headline,
      sideBadge: '01 — 04 CORE DISCIPLINES',
      sidePhoto: '',
      sidePhotoCaption: 'AI/ML & Data Engineering Systems',
    },
    process: {
      eyebrow: PORTFOLIO_DATA.process.eyebrow,
      headline: PORTFOLIO_DATA.process.headline,
      sideBadge: '01 — 03 EXECUTION PHASES',
    },
    milestones: {
      eyebrow: '// Milestones & Certifications',
      headline: PORTFOLIO_DATA.milestones.headline,
    },
    footer: {
      eyebrow: '// Available for Internships',
      ctaLine1: 'Looking for an AI/ML or',
      ctaLine2: 'Data Engineering intern?',
      ctaButtonLabel: 'Get in Touch',
      universityTag: 'B.Tech CSE (AI & ML) · PCCOE Pune',
    },
  },
  galleryItems: PORTFOLIO_DATA.gallery.items.map((item) => ({ ...item })),
  skillColumns: PORTFOLIO_DATA.skills.columns.map((c) => ({ ...c, items: [...c.items] })),
  statement: PORTFOLIO_DATA.skills.statement,
  stats: PORTFOLIO_DATA.skills.stats.map((s) => ({ ...s })),
  projects: PORTFOLIO_DATA.projects.items.map((p) => ({ ...p, tags: [...p.tags] })),
  capabilities: PORTFOLIO_DATA.capabilities.items.map((c) => ({
    ...c,
    highlights: [...c.highlights],
  })),
  processSteps: PORTFOLIO_DATA.process.steps.map((s) => ({ ...s })),
  milestones: PORTFOLIO_DATA.milestones.cards.map((m) => ({
    ...m,
    metrics: [...m.metrics],
  })),
  certifications: [
    {
      id: 'cert-nptel-java',
      title: 'Programming in Java',
      issuer: 'SWAYAM-NPTEL',
      year: '2025',
    },
    {
      id: 'cert-gcp-genai',
      title: 'Generative AI Fundamentals',
      issuer: 'Google Cloud',
      year: '2025',
    },
    {
      id: 'cert-ai-odyssey',
      title: 'AI Odyssey LLM Workshop',
      issuer: 'AI Odyssey',
      year: '2025',
    },
    {
      id: 'cert-sih',
      title: 'Smart India Hackathon (SIH) Participant',
      issuer: 'Ministry of Education, India',
      year: '2025',
    },
  ],
  tickerItems: [...PORTFOLIO_DATA.milestones.tickerItems],
};

function mergeWithDefaults(parsed: Partial<PortfolioState> | null | undefined): PortfolioState {
  if (!parsed) return DEFAULT_STATE;
  return {
    ...DEFAULT_STATE,
    ...parsed,
    brand: { ...DEFAULT_STATE.brand, ...parsed.brand },
    hero: {
      ...DEFAULT_STATE.hero,
      ...parsed.hero,
      idPhoto: parsed.hero?.idPhoto || DEFAULT_STATE.hero.idPhoto,
    },
    socials: parsed.socials?.length ? parsed.socials : DEFAULT_STATE.socials,
    sections: {
      gallery: { ...DEFAULT_STATE.sections.gallery, ...parsed.sections?.gallery },
      skills: { ...DEFAULT_STATE.sections.skills, ...parsed.sections?.skills },
      projects: { ...DEFAULT_STATE.sections.projects, ...parsed.sections?.projects },
      capabilities: {
        ...DEFAULT_STATE.sections.capabilities,
        ...parsed.sections?.capabilities,
      },
      process: { ...DEFAULT_STATE.sections.process, ...parsed.sections?.process },
      milestones: { ...DEFAULT_STATE.sections.milestones, ...parsed.sections?.milestones },
      footer: { ...DEFAULT_STATE.sections.footer, ...parsed.sections?.footer },
    },
  };
}

interface PortfolioContextValue {
  data: PortfolioState;
  updateData: (updater: (prev: PortfolioState) => PortfolioState) => void;
  resetData: () => Promise<void>;
  pushToCloud: (overrideData?: PortfolioState) => Promise<boolean>;
  syncState: SyncState;
  syncMessage: string;
  dbStatus: 'loading' | 'connected' | 'empty' | 'error';
  dbError: string;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioState>(DEFAULT_STATE);
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [syncMessage, setSyncMessage] = useState('');
  const [dbStatus, setDbStatus] = useState<'loading' | 'connected' | 'empty' | 'error'>(
    supabase ? 'loading' : 'error'
  );
  const [dbError, setDbError] = useState(
    supabase ? '' : 'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY'
  );

  const latestDataRef = useRef(data);
  latestDataRef.current = data;
  const saveTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    },
    []
  );

  // Fetch directly from Supabase (no localStorage fallback)
  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;

    setDbStatus('loading');
    supabase
      .from(PORTFOLIO_TABLE)
      .select('data')
      .eq('id', CONFIG_ROW_ID)
      .maybeSingle()
      .then(({ data: row, error }) => {
        if (!active) return;
        if (error) {
          setDbStatus('error');
          setDbError(error.message);
          return;
        }
        if (!row?.data) {
          setDbStatus('empty');
          setDbError('No "main" row in portfolio_config yet.');
          return;
        }
        const merged = mergeWithDefaults(row.data as Partial<PortfolioState>);
        setData(merged);
        latestDataRef.current = merged;
        setDbStatus('connected');
        setDbError('');
      });

    return () => {
      active = false;
    };
  }, []);

  const pushToCloud = useCallback(async (overrideData?: PortfolioState): Promise<boolean> => {
    if (!supabase) {
      setSyncState('error');
      setSyncMessage('Supabase client missing');
      return false;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      setSyncState('error');
      setSyncMessage('Not signed in to Supabase');
      return false;
    }

    const payload = overrideData ?? latestDataRef.current;
    setSyncState('saving');
    setSyncMessage('Saving to Supabase...');

    const { error } = await supabase.from(PORTFOLIO_TABLE).upsert(
      {
        id: CONFIG_ROW_ID,
        data: payload,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (error) {
      setSyncState('error');
      setSyncMessage(`DB Error: ${error.message}`);
      setDbStatus('error');
      setDbError(error.message);
      return false;
    }

    setDbStatus('connected');
    setDbError('');
    setSyncState('saved');
    setSyncMessage('Saved to Supabase ✓');
    return true;
  }, []);

  const updateData = useCallback(
    (updater: (prev: PortfolioState) => PortfolioState) => {
      setData((prev) => {
        const next = updater(prev);
        latestDataRef.current = next;
        if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
        setSyncState('saving');
        setSyncMessage('Pending cloud sync...');
        saveTimerRef.current = window.setTimeout(() => {
          void pushToCloud(next);
        }, 450);
        return next;
      });
    },
    [pushToCloud]
  );

  const resetData = useCallback(async () => {
    setData(DEFAULT_STATE);
    latestDataRef.current = DEFAULT_STATE;
    await pushToCloud(DEFAULT_STATE);
  }, [pushToCloud]);

  return (
    <PortfolioContext.Provider
      value={{
        data,
        updateData,
        resetData,
        pushToCloud,
        syncState,
        syncMessage,
        dbStatus,
        dbError,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}

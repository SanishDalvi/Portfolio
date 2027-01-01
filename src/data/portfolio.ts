export interface NavItem {
  index: string;
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
}

export interface SkillColumn {
  category: string;
  items: string[];
}

export interface StatItem {
  value: number | null;
  prefix?: string;
  suffix?: string;
  displayText?: string;
  label: string;
}

export type ProjectVisualType =
  | 'gridmind'
  | 'shoppulse'
  | 'cropland'
  | 'mlsc'
  | 'smartcar';

export type ImageFitMode = 'contain' | 'cover' | 'auto';

export interface ImageFrame {
  /** 'contain' = Fit full image without cropping; 'cover' = Fill & pan/zoom; 'auto' = Match container aspect ratio to image */
  fit?: ImageFitMode;
  /** Zoom multiplier (1.0 - 2.2) */
  zoom?: number;
  /** Horizontal focal point percentage (0 - 100) */
  posX?: number;
  /** Vertical focal point percentage (0 - 100) */
  posY?: number;
  /** Backdrop behind 'contain' mode: 'auto' (edge-sampled), 'surface', or any CSS hex color */
  backdrop?: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  summary: string;
  tags: string[];
  visualType: ProjectVisualType;
  /** Optional screenshot/cover image path (e.g. '/projects/gridmind.png') */
  image?: string;
  /** Optional framing & aspect matching config for the showcase slot */
  imageFrame?: ImageFrame;
  metricBadge: string;
  liveUrl?: string;
  githubUrl?: string;
}

export interface CapabilityItem {
  index: string;
  title: string;
  description: string;
  highlights: string[];
  blueprintLabel?: string;
  metric?: string;
  codeLines?: string[];
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface MilestoneCard {
  id: string;
  index: string;
  category: string;
  period: string;
  title: string;
  organization: string;
  summary: string;
  metrics: string[];
  image?: string;
}

export const PORTFOLIO_DATA = {
  brand: {
    wordmark: 'SANISH.',
    fullName: 'SANISH DALVI',
    roleEyebrow: "Hey, 👋 I'm an AI/ML & Data Engineer",
    availability: 'Open to Internships',
    location: 'Pune, Maharashtra',
    fullLocation: 'Pune, Maharashtra, India',
    email: 'sanishdalvi@gmail.com',
    phone: '+91-9209397154',
    copyright: '© 2026 Sanish Dalvi',
    builtWith: 'Built with React, Tailwind & Framer Motion',
  },

  navLinks: [
    { index: '01', label: 'Home', href: '#home' },
    { index: '02', label: 'Stack', href: '#skills' },
    { index: '03', label: 'Work', href: '#work' },
    { index: '04', label: 'Extensions', href: '#extensions' },
    { index: '05', label: 'Open Source', href: '#opensource' },
    { index: '06', label: 'Focus', href: '#capabilities' },
    { index: '07', label: 'Milestones', href: '#milestones' },
    { index: '08', label: 'Contact', href: '#contact' },
  ] satisfies NavItem[],

  socials: [
    {
      label: 'GitHub',
      href: 'https://github.com/SanishDalvi',
      handle: 'SanishDalvi',
    },
    {
      label: 'LinkedIn',
      href: 'https://linkedin.com/in/sanish-dalvi-08b0b9421',
      handle: 'sanish-dalvi',
    },
    {
      label: 'LeetCode',
      href: 'https://leetcode.com/SanishDalvi',
      handle: 'SanishDalvi',
    },
  ] satisfies SocialLink[],

  hero: {
    intro:
      'B.Tech CSE (AI & ML) undergraduate at PCCOE Pune building production-ready machine learning pipelines, Hybrid RAG systems, and zero-cost serverless automation.',
    portraitCaption: 'PCCOE PUNE · CSE (AI & ML) · CLASS OF 2029',
  },

  gallery: {
    eyebrow: '// Visual Reel',
    headline: 'Snapshots & Builds',
    items: [
      { image: 'https://picsum.photos/seed/mlops1/800/1000', alt: 'ML pipeline workspace' },
      { image: 'https://picsum.photos/seed/code2/800/1000', alt: 'Algorithmic engineering setup' },
      { image: 'https://picsum.photos/seed/data3/800/1000', alt: 'Telemetry visualization screen' },
      { image: 'https://picsum.photos/seed/server4/800/1000', alt: 'Serverless automation architecture' },
      { image: 'https://picsum.photos/seed/robot5/800/1000', alt: 'Embedded hardware build' },
      { image: 'https://picsum.photos/seed/campus6/800/1000', alt: 'PCCOE engineering studio' },
    ],
  },

  skills: {
    eyebrow: '// Skills',
    columns: [
      {
        category: 'AI / ML & Data',
        items: [
          'PyTorch',
          'TensorFlow',
          'Scikit-learn',
          'XGBoost',
          'LightGBM',
          'CatBoost',
          'Pandas',
          'NumPy',
          'Hybrid RAG & LLMs',
        ],
      },
      {
        category: 'Languages & Core CS',
        items: [
          'Python (Primary)',
          'C++ (Competitive Programming)',
          'Java',
          'C',
          'Data Structures & Algorithms',
        ],
      },
      {
        category: 'Automation & Systems',
        items: [
          'Git & GitHub',
          'GitHub Actions',
          'GraphQL APIs',
          'Vercel',
          'Render',
          'SMTP Automation',
          'ESP / Embedded Systems',
        ],
      },
    ] satisfies SkillColumn[],
    statement:
      'I focus on turning raw telemetry and real-world bottlenecks into measurable ML models and self-running systems — from client-side clickstream inference engines to serverless GitHub Actions pipelines.',
    stats: [
      {
        value: 200,
        suffix: '+',
        label: 'LeetCode Problems Solved (C++)',
      },
      {
        value: 40,
        suffix: '+',
        label: 'Cohort Peers Mentored (MLSC)',
      },
      {
        value: 21,
        prefix: 'Rank ',
        label: 'DSA War 2026 (Top 1%)',
      },
      {
        value: null,
        displayText: '8.5',
        label: 'CGPA · B.Tech CSE (AI & ML), PCCOE',
      },
    ] satisfies StatItem[],
  },

  projects: {
    eyebrow: '// Explore Work',
    headline: 'A Showcase of My Latest Projects',
    items: [
      {
        id: 'gridmind',
        index: '01',
        title: 'GridMind — Energy Telemetry & Hybrid RAG',
        subtitle: 'Smart-Meter Analytics & Advisory Copilot',
        summary:
          'Deployed a Hybrid RAG pipeline and 24-hour analytics dashboard over multi-year smart-meter load curves (10.01 kWh mean daily load, 2.9x evening peak detection) paired with an Energy Advisory Copilot benchmarking 85% LED lighting savings.',
        tags: ['Python', 'Hybrid RAG', 'Pandas', 'Render'],
        visualType: 'gridmind',
        metricBadge: '2.9x Peak · 85% LED Savings',
        liveUrl: 'https://lnkd.in/dzrqGiUn',
      },
      {
        id: 'shoppulse',
        index: '02',
        title: 'ShopPulse AI — E-Commerce Conversion Predictor',
        subtitle: 'Client-Side Inference & Clickstream Ensembles',
        summary:
          'Zero-backend Vercel storefront with client-side inference. Quad-Ensemble models on 12,205 UCI sessions lifted F1 to 68.44% (0.9372 ROC-AUC), while LightGBM clickstream models across 455,401 sessions achieved 92.44% F1 and 0.9974 ROC-AUC.',
        tags: ['XGBoost', 'LightGBM', 'Pandas', 'Vercel'],
        visualType: 'shoppulse',
        metricBadge: '0.9974 ROC-AUC · 92.44% F1',
        liveUrl: 'https://shoppers-intention-predictor.vercel.app/',
        githubUrl: 'https://github.com/SanishDalvi/Shoppers-intention-predictor',
      },
      {
        id: 'cropland',
        index: '03',
        title: 'Satellite Cropland Classification Pipeline',
        subtitle: '7-Class Remote Sensing Tabular ML',
        summary:
          'Engineered a 7-class tabular ML pipeline across 97,731 satellite telemetry samples, systematically benchmarking LightGBM, XGBoost, and CatBoost ensembles for high-accuracy land-cover prediction.',
        tags: ['LightGBM', 'XGBoost', 'CatBoost', 'Scikit-learn'],
        visualType: 'cropland',
        metricBadge: '97,731 Samples · 7 Classes',
      },
      {
        id: 'mlsc-pipeline',
        index: '04',
        title: 'MLSC DSA Cohort & Telemetry Pipeline',
        subtitle: 'Zero-Cost Serverless GitHub Actions Engine',
        summary:
          'Serverless, zero-cost GitHub Actions + Python pipeline triggered every 45 minutes via cron webhooks to track live LeetCode GraphQL stats for 40+ peers, log daily CSV history (2:00 AM IST rollover), and trigger automated 9:00 PM IST SMTP reminders.',
        tags: ['Python', 'GitHub Actions', 'GraphQL', 'SMTP'],
        visualType: 'mlsc',
        metricBadge: '45m Cron · 40+ Peers Tracked',
        githubUrl: 'https://github.com/SanishDalvi',
      },
      {
        id: 'smart-car',
        index: '05',
        title: 'Autonomous Line-Following Smart Car',
        subtitle: 'ESP Embedded Control & Sensor Array',
        summary:
          'Iteratively engineered embedded robotics build upgraded from a 2-sensor Arduino Uno prototype to an ESP microcontroller architecture driving 4 parallel BO motors via an L298N driver and a 5-IR sensor array.',
        tags: ['ESP', 'Embedded C++', '5-IR Array', 'L298N'],
        visualType: 'smartcar',
        metricBadge: '5-IR Array · 4-Motor Drive',
      },
    ] satisfies ProjectItem[],
  },

  capabilities: {
    eyebrow: '// Capabilities',
    headline: 'What I Build & Bring to a Team',
    items: [
      {
        index: '01',
        title: 'Applied Machine Learning & Predictive Modeling',
        description:
          'Designing end-to-end tabular and time-series ML pipelines, feature engineering, ensemble benchmarking (XGBoost, LightGBM, CatBoost), and rigorous evaluation on real-world datasets.',
        highlights: ['Feature Engineering', 'Ensemble Benchmarking', 'Leakage-Free Validation'],
      },
      {
        index: '02',
        title: 'Hybrid RAG & Generative AI Systems',
        description:
          'Pairing structured telemetry and analytics dashboards with grounded LLM advisory workflows built for measurable real-world utility.',
        highlights: ['Dense + Sparse Retrieval', 'Telemetry Grounding', 'Actionable Copilots'],
      },
      {
        index: '03',
        title: 'Zero-Cost Serverless Automation & Data Pipelines',
        description:
          'Turning repetitive manual tracking into reliable Python, GitHub Actions, GraphQL, and webhook-driven systems with clean CSV/data logging.',
        highlights: ['GitHub Actions Cron', 'GraphQL Ingestion', 'SMTP Alerting'],
      },
      {
        index: '04',
        title: 'Algorithmic Problem Solving & Technical Mentorship',
        description:
          '200+ LeetCode problems solved in C++, Top 1% competitive programming finish, and active leadership mentoring 40+ peers in structured DSA cohorts.',
        highlights: ['200+ LeetCode (C++)', 'Top 1% DSA War 2026', '40+ Peers Mentored'],
      },
    ] satisfies CapabilityItem[],
  },

  process: {
    eyebrow: '// Process',
    headline: 'My Engineering Workflow',
    steps: [
      {
        number: '01',
        title: 'Frame & Explore',
        description:
          'Audit raw datasets, define leakage-free targets and baselines, and map system constraints before writing complex models or pipelines.',
      },
      {
        number: '02',
        title: 'Build & Benchmark',
        description:
          'Iterate fast with reproducible Python notebooks, ensemble comparisons, and clean modular code — prioritizing measurable gains over hype.',
      },
      {
        number: '03',
        title: 'Ship & Automate',
        description:
          'Deploy lean demos on Vercel/Render or wire up zero-cost GitHub Actions automation so projects stay live, verifiable, and self-updating.',
      },
    ] satisfies ProcessStep[],
  },

  milestones: {
    eyebrow: '// Milestones',
    headline: 'Leadership, Hackathons & Recognition',
    cards: [
      {
        id: 'mlsc-lead',
        index: '01',
        category: 'Leadership',
        period: '2025 – Present',
        title: 'Junior Competitive Programmer & Tier 2 DSA Lead',
        organization: 'MLSC, PCCOE',
        summary:
          'Leading and mentoring a cohort of 40+ peers, engineering the automated progress tracker, and collaborating on chapter projects like Parix Storyverse.',
        metrics: ['40+ Peers Mentored', 'Automated GraphQL Tracker', 'Parix Storyverse'],
      },
      {
        id: 'dsa-war',
        index: '02',
        category: 'Competitive Programming',
        period: '2026',
        title: 'Rank 21 (Top 1%) — DSA War 2026',
        organization: 'Devengers · Hosted on Unstop',
        summary:
          'Secured Rank 21 nationwide in the Devengers online algorithmic assessment hosted on Unstop, demonstrating speed and accuracy under competitive constraints.',
        metrics: ['Rank 21 Nationwide', 'Top 1% Percentile', 'C++ Algorithms'],
      },
      {
        id: 'prompt-replay',
        index: '03',
        category: 'Hackathon / Challenge',
        period: '2025',
        title: '1st Prize — Prompt Replay',
        organization: 'Competitive AI Prompting',
        summary:
          'Won first place in a timed competitive image-generation prompting challenge recreating complex visual references from scratch.',
        metrics: ['1st Place Winner', 'Timed Prompt Engineering', 'Visual Fidelity'],
      },
      {
        id: 'education',
        index: '04',
        category: 'Education & Credentials',
        period: 'Expected May 2029',
        title: 'B.Tech in CSE (AI & ML) — PCCOE Pune',
        organization: '8.5 CGPA · Class XII: 92% · Class X: 95%',
        summary:
          'Certifications in Java (SWAYAM-NPTEL), Generative AI (Google Cloud), AI Odyssey LLM Workshop, and Smart India Hackathon (SIH) participation.',
        metrics: ['8.5 CGPA', 'Google Cloud Gen AI', 'SWAYAM-NPTEL Java', 'SIH Participant'],
      },
    ] satisfies MilestoneCard[],
    tickerItems: [
      'PCCOE PUNE',
      'MLSC TIER 2 LEAD',
      'SMART INDIA HACKATHON',
      'AI ODYSSEY',
      'GOOGLE CLOUD GEN AI',
      'SWAYAM NPTEL',
      'DSA WAR 2026',
    ],
  },

  footer: {
    quickLinks: [
      { label: 'HOME', href: '#home' },
      { label: 'TECH STACK', href: '#skills' },
      { label: 'PROJECTS', href: '#work' },
      { label: 'EXTENSIONS', href: '#extensions' },
      { label: 'OPEN SOURCE', href: '#opensource' },
      { label: 'CAPABILITIES', href: '#capabilities' },
      { label: 'MILESTONES', href: '#milestones' },
    ],
    profiles: [
      { label: 'GITHUB', href: 'https://github.com/SanishDalvi' },
      { label: 'LINKEDIN', href: 'https://linkedin.com/in/sanish-dalvi-08b0b9421' },
      { label: 'LEETCODE', href: 'https://leetcode.com/SanishDalvi' },
    ],
  },
} as const;


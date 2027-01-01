import { useState } from 'react';
import {
  Braces,
  Cloud,
  Code2,
  Cpu,
  Database,
  Mail,
  Network,
  Sparkles,
  Terminal,
  Workflow,
  Zap,
} from 'lucide-react';

interface TechMeta {
  /** Short clean display label (e.g. strips parenthetical notes when desired) */
  label: string;
  /** Optional subtitle badge (e.g. "Primary", "CP") */
  note?: string;
  /** Devicon SVG URL (with crisp fallback icon if offline/blocked) */
  iconUrl?: string;
  /** Subtle brand accent color for hover border/glow */
  color: string;
  /** Invert monochrome dark icons in dark theme (e.g. GitHub, Vercel) */
  invertInDark?: boolean;
  /** Fallback Lucide icon key */
  fallback: 'code' | 'cpu' | 'db' | 'cloud' | 'terminal' | 'sparkles' | 'workflow' | 'network' | 'mail' | 'braces' | 'zap';
}

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';
const SIMPLE = 'https://cdn.simpleicons.org';

const TECH_RULES: Array<{ match: RegExp; meta: Omit<TechMeta, 'label' | 'note'> }> = [
  { match: /pytorch/i, meta: { iconUrl: `${DEVICON}/pytorch/pytorch-original.svg`, color: '#EE4C2C', fallback: 'sparkles' } },
  { match: /tensorflow/i, meta: { iconUrl: `${DEVICON}/tensorflow/tensorflow-original.svg`, color: '#FF6F00', fallback: 'cpu' } },
  { match: /scikit|sklearn/i, meta: { iconUrl: `${DEVICON}/scikitlearn/scikitlearn-original.svg`, color: '#F7931E', fallback: 'zap' } },
  { match: /xgboost/i, meta: { iconUrl: `${SIMPLE}/xgboost/189AB4`, color: '#189AB4', fallback: 'zap' } },
  { match: /lightgbm/i, meta: { color: '#7AF298', fallback: 'zap' } },
  { match: /catboost/i, meta: { color: '#FFCC00', fallback: 'sparkles' } },
  { match: /pandas/i, meta: { iconUrl: `${DEVICON}/pandas/pandas-original.svg`, color: '#8B5CF6', fallback: 'db' } },
  { match: /numpy/i, meta: { iconUrl: `${DEVICON}/numpy/numpy-original.svg`, color: '#4DABCF', fallback: 'braces' } },
  { match: /matplotlib/i, meta: { iconUrl: `${DEVICON}/matplotlib/matplotlib-original.svg`, color: '#11557C', fallback: 'sparkles' } },
  { match: /seaborn/i, meta: { color: '#4C72B0', fallback: 'sparkles' } },
  { match: /jupyter/i, meta: { iconUrl: `${DEVICON}/jupyter/jupyter-original.svg`, color: '#F37626', fallback: 'terminal' } },
  { match: /opencv/i, meta: { iconUrl: `${DEVICON}/opencv/opencv-original.svg`, color: '#5C3EE8', fallback: 'cpu' } },
  { match: /keras/i, meta: { iconUrl: `${DEVICON}/keras/keras-original.svg`, color: '#D00000', fallback: 'cpu' } },
  { match: /hugging\s*face/i, meta: { iconUrl: `${SIMPLE}/huggingface/FFD21E`, color: '#FFD21E', fallback: 'sparkles' } },
  { match: /langchain/i, meta: { iconUrl: `${SIMPLE}/langchain/1C3C3C`, color: '#7AF298', invertInDark: true, fallback: 'network' } },
  { match: /\brag\b|llm|gen\s*ai|generative/i, meta: { color: '#7AF298', fallback: 'sparkles' } },

  // Languages & Core CS
  { match: /^python\b/i, meta: { iconUrl: `${DEVICON}/python/python-original.svg`, color: '#3776AB', fallback: 'code' } },
  { match: /c\+\+|cpp/i, meta: { iconUrl: `${DEVICON}/cplusplus/cplusplus-original.svg`, color: '#00599C', fallback: 'code' } },
  { match: /^java\b/i, meta: { iconUrl: `${DEVICON}/java/java-original.svg`, color: '#ED8B00', fallback: 'code' } },
  { match: /^c\b(?!\+\+|#)/i, meta: { iconUrl: `${DEVICON}/c/c-original.svg`, color: '#A8B9CC', fallback: 'code' } },
  { match: /typescript|\bts\b/i, meta: { iconUrl: `${DEVICON}/typescript/typescript-original.svg`, color: '#3178C6', fallback: 'code' } },
  { match: /javascript|\bjs\b/i, meta: { iconUrl: `${DEVICON}/javascript/javascript-original.svg`, color: '#F7DF1E', fallback: 'code' } },
  { match: /react/i, meta: { iconUrl: `${DEVICON}/react/react-original.svg`, color: '#61DAFB', fallback: 'code' } },
  { match: /next\.?js/i, meta: { iconUrl: `${DEVICON}/nextjs/nextjs-original.svg`, color: '#94A3B8', invertInDark: true, fallback: 'code' } },
  { match: /tailwind/i, meta: { iconUrl: `${DEVICON}/tailwindcss/tailwindcss-original.svg`, color: '#06B6D4', fallback: 'code' } },
  { match: /node\.?js/i, meta: { iconUrl: `${DEVICON}/nodejs/nodejs-original.svg`, color: '#5FA04E', fallback: 'terminal' } },
  { match: /fastapi/i, meta: { iconUrl: `${DEVICON}/fastapi/fastapi-original.svg`, color: '#009688', fallback: 'zap' } },
  { match: /flask/i, meta: { iconUrl: `${DEVICON}/flask/flask-original.svg`, color: '#94A3B8', invertInDark: true, fallback: 'terminal' } },
  { match: /html/i, meta: { iconUrl: `${DEVICON}/html5/html5-original.svg`, color: '#E34F26', fallback: 'code' } },
  { match: /css/i, meta: { iconUrl: `${DEVICON}/css3/css3-original.svg`, color: '#1572B6', fallback: 'code' } },
  { match: /dsa|data structures|algorithms/i, meta: { color: '#7AF298', fallback: 'braces' } },

  // Automation, Cloud & Systems
  { match: /github\s*actions/i, meta: { iconUrl: `${DEVICON}/githubactions/githubactions-original.svg`, color: '#2088FF', fallback: 'workflow' } },
  { match: /git\s*&\s*github|\bgithub\b/i, meta: { iconUrl: `${DEVICON}/github/github-original.svg`, color: '#94A3B8', invertInDark: true, fallback: 'workflow' } },
  { match: /\bgit\b/i, meta: { iconUrl: `${DEVICON}/git/git-original.svg`, color: '#F05032', fallback: 'workflow' } },
  { match: /graphql/i, meta: { iconUrl: `${DEVICON}/graphql/graphql-plain.svg`, color: '#E10098', fallback: 'network' } },
  { match: /vercel/i, meta: { iconUrl: `${DEVICON}/vercel/vercel-original.svg`, color: '#94A3B8', invertInDark: true, fallback: 'cloud' } },
  { match: /render/i, meta: { iconUrl: `${SIMPLE}/render/46E3B7`, color: '#46E3B7', fallback: 'cloud' } },
  { match: /docker/i, meta: { iconUrl: `${DEVICON}/docker/docker-original.svg`, color: '#2496ED', fallback: 'cloud' } },
  { match: /supabase/i, meta: { iconUrl: `${DEVICON}/supabase/supabase-original.svg`, color: '#3ECF8E', fallback: 'db' } },
  { match: /postgres/i, meta: { iconUrl: `${DEVICON}/postgresql/postgresql-original.svg`, color: '#4169E1', fallback: 'db' } },
  { match: /mongodb/i, meta: { iconUrl: `${DEVICON}/mongodb/mongodb-original.svg`, color: '#47A248', fallback: 'db' } },
  { match: /sql/i, meta: { iconUrl: `${DEVICON}/azuresqldatabase/azuresqldatabase-original.svg`, color: '#38BDF8', fallback: 'db' } },
  { match: /linux/i, meta: { iconUrl: `${DEVICON}/linux/linux-original.svg`, color: '#FCC624', fallback: 'terminal' } },
  { match: /smtp|email|mail/i, meta: { color: '#38BDF8', fallback: 'mail' } },
  { match: /esp|arduino|embedded|iot|robotics/i, meta: { iconUrl: `${DEVICON}/arduino/arduino-original.svg`, color: '#00979D', fallback: 'cpu' } },
  { match: /aws|amazon/i, meta: { iconUrl: `${DEVICON}/amazonwebservices/amazonwebservices-original-wordmark.svg`, color: '#FF9900', fallback: 'cloud' } },
  { match: /gcp|google\s*cloud/i, meta: { iconUrl: `${DEVICON}/googlecloud/googlecloud-original.svg`, color: '#4285F4', fallback: 'cloud' } },
  { match: /firebase/i, meta: { iconUrl: `${DEVICON}/firebase/firebase-original.svg`, color: '#FFCA28', fallback: 'cloud' } },
];

export function resolveTechMeta(rawName: string): TechMeta {
  const matchParen = rawName.match(/^(.*?)\s*\((.*?)\)\s*$/);
  const label = matchParen ? matchParen[1].trim() : rawName.trim();
  const note = matchParen ? matchParen[2].trim() : undefined;

  for (const rule of TECH_RULES) {
    if (rule.match.test(rawName)) {
      return {
        label,
        note,
        ...rule.meta,
      };
    }
  }

  return {
    label,
    note,
    color: '#7AF298',
    fallback: 'code',
  };
}

export function FallbackIcon({
  kind,
  color,
  className = 'h-6 w-6',
}: {
  kind: TechMeta['fallback'];
  color: string;
  className?: string;
}) {
  const props = { className, style: { color }, 'aria-hidden': true as const };
  switch (kind) {
    case 'cpu':
      return <Cpu {...props} />;
    case 'db':
      return <Database {...props} />;
    case 'cloud':
      return <Cloud {...props} />;
    case 'terminal':
      return <Terminal {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'workflow':
      return <Workflow {...props} />;
    case 'network':
      return <Network {...props} />;
    case 'mail':
      return <Mail {...props} />;
    case 'braces':
      return <Braces {...props} />;
    case 'zap':
      return <Zap {...props} />;
    default:
      return <Code2 {...props} />;
  }
}

export function TechLogoCard({
  name,
  category,
}: {
  name: string;
  category?: string;
}) {
  const meta = resolveTechMeta(name);
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className="group relative flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-5 text-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-[var(--accent)]/60 hover:bg-[var(--surface-subtle)] hover:shadow-[0_12px_32px_-12px_var(--glow)]"
      title={category ? `${name} · ${category}` : name}
    >
      {/* Subtle hover aura tinted to the technology's brand color */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 left-1/2 h-16 w-16 -translate-x-1/2 rounded-full opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-35"
        style={{ backgroundColor: meta.color }}
      />

      <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110">
        {meta.iconUrl && !imgFailed ? (
          <img
            src={meta.iconUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
            className={`h-7 w-7 object-contain transition-transform duration-300 ${
              meta.invertInDark ? 'tech-invert-dark' : ''
            }`}
          />
        ) : (
          <FallbackIcon kind={meta.fallback} color={meta.color} />
        )}
      </div>

      <div className="relative z-10 flex flex-col items-center gap-0.5">
        <span className="font-display text-xs font-semibold leading-tight text-[var(--ink)] sm:text-[13px]">
          {meta.label}
        </span>
        {meta.note && (
          <span className="font-mono text-[10px] leading-tight text-[var(--muted)]">
            {meta.note}
          </span>
        )}
      </div>
    </div>
  );
}


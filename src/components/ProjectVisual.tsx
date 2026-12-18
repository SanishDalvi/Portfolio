import type { ProjectVisualType } from '../data/portfolio';

interface ProjectVisualProps {
  type: ProjectVisualType;
}

/**
 * Custom Swiss-editorial SVG/UI telemetry mockups tailored to each project.
 * Uses only monochrome editorial tokens + single signal green accent.
 */
export function ProjectVisual({ type }: ProjectVisualProps) {
  switch (type) {
    case 'gridmind':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[var(--surface-subtle)] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <span className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
              24H SMART-METER LOAD CURVE
            </span>
            <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent)]">
              2.9x EVENING PEAK
            </span>
          </div>

          <svg viewBox="0 0 360 120" className="my-2 h-28 w-full" aria-hidden="true">
            {/* Baseline grid */}
            <line x1="0" y1="95" x2="360" y2="95" stroke="var(--border-strong)" strokeWidth="1" />
            <line x1="0" y1="60" x2="360" y2="60" stroke="var(--border)" strokeDasharray="3 3" />
            <line x1="0" y1="25" x2="360" y2="25" stroke="var(--border)" strokeDasharray="3 3" />
            {/* Load curve */}
            <path
              d="M 8 84 C 42 86, 64 78, 92 70 C 120 62, 145 72, 178 66 C 210 60, 232 22, 268 18 C 296 15, 322 52, 352 74"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="2"
            />
            {/* Peak highlight dot */}
            <circle cx="268" cy="18" r="5" fill="var(--accent)" />
            <line x1="268" y1="18" x2="268" y2="95" stroke="var(--accent)" strokeDasharray="2 3" />
            <text
              x="278"
              y="22"
              fill="var(--ink)"
              fontFamily="JetBrains Mono, monospace"
              fontSize="9"
              fontWeight="600"
            >
              PEAK 2.9x
            </text>
          </svg>

          <div className="grid grid-cols-3 gap-2 border-t border-[var(--border)] pt-3 font-mono text-[10px]">
            <div>
              <div className="text-[var(--muted)]">MEAN DAILY</div>
              <div className="font-semibold text-[var(--ink)]">10.01 kWh</div>
            </div>
            <div>
              <div className="text-[var(--muted)]">COPILOT</div>
              <div className="font-semibold text-[var(--ink)]">Hybrid RAG</div>
            </div>
            <div>
              <div className="text-[var(--muted)]">BENCHMARK</div>
              <div className="font-semibold text-[var(--accent)]">-85% LED</div>
            </div>
          </div>
        </div>
      );

    case 'shoppulse':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[var(--surface-subtle)] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <span className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
              ROC-AUC &amp; CLICKSTREAM TELEMETRY
            </span>
            <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent)]">
              AUC 0.9974
            </span>
          </div>

          <div className="my-2 grid grid-cols-12 items-center gap-4">
            <svg viewBox="0 0 120 100" className="col-span-5 h-24 w-full" aria-hidden="true">
              <rect x="10" y="8" width="96" height="84" fill="var(--surface)" stroke="var(--border-strong)" />
              <line x1="10" y1="92" x2="106" y2="8" stroke="var(--border-strong)" strokeDasharray="3 3" />
              {/* LightGBM Curve */}
              <path
                d="M 10 92 L 12 14 C 14 9, 25 8, 106 8"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.2"
              />
              {/* Quad-Ensemble Curve */}
              <path
                d="M 10 92 C 18 32, 34 16, 106 8"
                fill="none"
                stroke="var(--ink)"
                strokeWidth="1.5"
              />
            </svg>

            <div className="col-span-7 space-y-2.5 font-mono text-[10px]">
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                <div className="flex justify-between text-[var(--muted)]">
                  <span>LIGHTGBM (455K)</span>
                  <span className="text-[var(--accent)]">92.44% F1</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--surface-subtle)]">
                  <div className="h-1.5 w-[92%] rounded-full bg-[var(--accent)]" />
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                <div className="flex justify-between text-[var(--muted)]">
                  <span>QUAD-ENS (12.2K)</span>
                  <span className="text-[var(--ink)]">68.44% F1</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--surface-subtle)]">
                  <div className="h-1.5 w-[68%] rounded-full bg-[var(--ink)]" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 font-mono text-[10px] text-[var(--muted)]">
            <span>CLIENT-SIDE INFERENCE</span>
            <span className="font-semibold text-[var(--ink)]">455,401 SESSIONS</span>
          </div>
        </div>
      );

    case 'cropland':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[var(--surface-subtle)] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <span className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
              7-CLASS LAND-COVER MATRIX
            </span>
            <span className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--ink)]">
              97,731 SAMPLES
            </span>
          </div>

          <div className="my-2 grid grid-cols-7 gap-1.5" aria-hidden="true">
            {Array.from({ length: 28 }).map((_, i) => {
              const isAccent = i === 3 || i === 10 || i === 18 || i === 24;
              const isDark = i % 5 === 0 || i === 12 || i === 19;
              return (
                <div
                  key={i}
                  className={`aspect-square rounded-[4px] border ${
                    isAccent
                      ? 'border-[var(--accent)] bg-[var(--accent)]/85'
                      : isDark
                        ? 'border-[var(--ink)] bg-[var(--ink)]/80'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                  }`}
                />
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-[var(--border)] pt-3 font-mono text-[10px]">
            <div className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-center text-[var(--ink)]">
              LightGBM
            </div>
            <div className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-center text-[var(--ink)]">
              XGBoost
            </div>
            <div className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-center text-[var(--ink)]">
              CatBoost
            </div>
          </div>
        </div>
      );

    case 'mlsc':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[var(--surface-subtle)] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <span className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
              SERVERLESS CRON TELEMETRY DAG
            </span>
            <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent)]">
              ZERO-COST CI/CD
            </span>
          </div>

          <div className="my-3 flex items-center justify-between gap-2 font-mono text-[10px]" aria-hidden="true">
            <div className="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] p-2.5 text-center">
              <div className="text-[var(--muted)]">TRIGGER</div>
              <div className="mt-0.5 font-semibold text-[var(--ink)]">45m Cron</div>
            </div>
            <span className="text-[var(--muted)]">→</span>
            <div className="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] p-2.5 text-center">
              <div className="text-[var(--muted)]">INGEST</div>
              <div className="mt-0.5 font-semibold text-[var(--ink)]">GraphQL</div>
            </div>
            <span className="text-[var(--muted)]">→</span>
            <div className="flex-1 rounded-lg border border-[var(--accent)] bg-[var(--surface)] p-2.5 text-center">
              <div className="text-[var(--accent)]">NOTIFY</div>
              <div className="mt-0.5 font-semibold text-[var(--ink)]">SMTP 21:00</div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 font-mono text-[10px] text-[var(--muted)]">
            <span>02:00 IST CSV ROLLOVER</span>
            <span className="font-semibold text-[var(--ink)]">40+ PEERS</span>
          </div>
        </div>
      );

    case 'smartcar':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[var(--surface-subtle)] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <span className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
              ESP + L298N + 5-IR SENSOR ARRAY
            </span>
            <span className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--ink)]">
              4x BO MOTORS
            </span>
          </div>

          <svg viewBox="0 0 360 110" className="my-2 h-24 w-full" aria-hidden="true">
            {/* Track path */}
            <path
              d="M 10 85 C 85 85, 110 28, 185 52 C 250 72, 285 25, 350 32"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* 5-IR Sensor Array Bar */}
            <rect x="155" y="38" width="60" height="22" rx="4" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.5" />
            {[164, 174, 185, 196, 206].map((cx, idx) => (
              <circle
                key={cx}
                cx={cx}
                cy={49}
                r="3"
                fill={idx === 2 ? 'var(--accent)' : 'var(--border-strong)'}
              />
            ))}
          </svg>

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 font-mono text-[10px] text-[var(--muted)]">
            <span>ARDUINO UNO → ESP UPGRADE</span>
            <span className="font-semibold text-[var(--ink)]">EMBEDDED C++</span>
          </div>
        </div>
      );
  }
}


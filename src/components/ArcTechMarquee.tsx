import { useEffect, useMemo, useRef, useState } from 'react';
import { FallbackIcon, resolveTechMeta } from './TechLogo';

interface ArcTechMarqueeProps {
  items: string[];
  paused?: boolean;
  /** Pixels per second */
  speed?: number;
  /** Direction: 1 moves left-to-right, -1 moves right-to-left */
  direction?: -1 | 1;
  /** Vertical drop (px) from center peak to left/right edge */
  arcDepth?: number;
  /** Maximum tangent tilt (deg) at edges */
  maxTilt?: number;
  className?: string;
}

function TechPillContent({ name }: { name: string }) {
  const meta = resolveTechMeta(name);
  const [failed, setFailed] = useState(false);

  return (
    <div className="inline-flex h-11 items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 shadow-[0_8px_22px_-12px_rgba(0,0,0,0.55)] whitespace-nowrap transition-colors duration-200 hover:border-[var(--accent)]/80">
      <span className="flex h-5 w-5 shrink-0 items-center justify-center">
        {meta.iconUrl && !failed ? (
          <img
            src={meta.iconUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            draggable={false}
            onError={() => setFailed(true)}
            className={`h-4 w-4 object-contain ${meta.invertInDark ? 'tech-invert-dark' : ''}`}
          />
        ) : (
          <FallbackIcon kind={meta.fallback} color={meta.color} className="h-4 w-4" />
        )}
      </span>
      <span className="font-mono text-xs font-semibold tracking-tight text-[var(--ink)] antialiased">
        {meta.label}
      </span>
    </div>
  );
}

/**
 * Box-free, full-width auto-scrolling marquee that arcs smoothly upward
 * at the horizontal center. Driven by GPU transform updates inside rAF.
 */
export function ArcTechMarquee({
  items,
  paused = false,
  speed = 46,
  direction = -1,
  arcDepth = 30,
  maxTilt = 4.5,
  className = '',
}: ArcTechMarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const hoveredRef = useRef(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  // Duplicate list enough times so wide screens stay seamlessly filled
  const repeated = useMemo(() => {
    if (!items.length) return [];
    const copies = items.length < 14 ? 3 : 2;
    return Array.from({ length: copies }, (_, c) =>
      items.map((name, i) => ({ key: `${c}-${i}-${name}`, name, isDup: c > 0 }))
    ).flat();
  }, [items]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !repeated.length) return undefined;

    const gap = 20;
    let widths: number[] = [];
    let positions: number[] = [];
    let totalWidth = 0;
    let containerWidth = container.clientWidth || 1200;

    const measure = () => {
      containerWidth = container.clientWidth || 1200;
      widths = repeated.map((_, i) => itemRefs.current[i]?.offsetWidth || 124);
      let cursor = 0;
      positions = widths.map((w) => {
        const x = cursor;
        cursor += w + gap;
        return x;
      });
      totalWidth = Math.max(cursor, 1);
    };

    const applyArcTransforms = () => {
      const half = containerWidth / 2;
      for (let i = 0; i < repeated.length; i += 1) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const w = widths[i] || 124;
        const x = positions[i] || 0;
        const center = x + w / 2;
        // Normalized position: -1 (left edge), 0 (center peak), +1 (right edge)
        const t = Math.max(-1.25, Math.min(1.25, (center - half) / Math.max(half, 1)));
        const y = t * t * arcDepth;
        const rot = t * maxTilt;
        // Keep scale at 1.0 (no raster upscaling) and avoid early opacity dimming for crisp text
        const opacity = Math.abs(t) > 0.88 ? Math.max(0.2, 1 - ((Math.abs(t) - 0.88) / 0.22) * 0.8) : 1;

        el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) rotate(${rot.toFixed(1)}deg)`;
        el.style.opacity = opacity.toFixed(2);
      }
    };

    measure();
    applyArcTransforms();

    let lastTime = performance.now();
    let rafId = 0;
    let measureTimer = 0;

    const onResize = () => {
      measure();
      applyArcTransforms();
    };
    window.addEventListener('resize', onResize, { passive: true });

    // Re-measure shortly after fonts/images settle so widths match perfectly
    measureTimer = window.setTimeout(() => {
      measure();
      applyArcTransforms();
    }, 350);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!pausedRef.current && !hoveredRef.current && totalWidth > 0) {
        const delta = direction * speed * dt;
        for (let i = 0; i < positions.length; i += 1) {
          positions[i] += delta;
        }
        // Seamlessly recycle pills that leave either side
        if (direction < 0) {
          let maxEnd = -Infinity;
          for (let i = 0; i < positions.length; i += 1) {
            const end = positions[i] + widths[i];
            if (end > maxEnd) maxEnd = end;
          }
          for (let i = 0; i < positions.length; i += 1) {
            if (positions[i] + widths[i] < -80) {
              positions[i] = maxEnd + gap;
              maxEnd = positions[i] + widths[i];
            }
          }
        } else {
          let minStart = Infinity;
          for (let i = 0; i < positions.length; i += 1) {
            if (positions[i] < minStart) minStart = positions[i];
          }
          for (let i = positions.length - 1; i >= 0; i -= 1) {
            if (positions[i] > containerWidth + 80) {
              positions[i] = minStart - widths[i] - gap;
              minStart = positions[i];
            }
          }
        }
        applyArcTransforms();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(measureTimer);
      window.removeEventListener('resize', onResize);
    };
  }, [repeated, speed, direction, arcDepth, maxTilt]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      style={{ height: `${Math.round(arcDepth + 62)}px` }}
      className={`edge-fade-mask relative w-full overflow-hidden select-none ${className}`}
      aria-label="Scrolling tech stack logos"
    >
      {repeated.map((entry, idx) => (
        <div
          key={entry.key}
          ref={(node) => {
            itemRefs.current[idx] = node;
          }}
          aria-hidden={entry.isDup ? 'true' : undefined}
          className="absolute top-3 left-0"
        >
          <TechPillContent name={entry.name} />
        </div>
      ))}
    </div>
  );
}

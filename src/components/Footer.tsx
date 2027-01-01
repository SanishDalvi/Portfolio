import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { CodeDivider } from './CodeDivider';
import { KineticText } from './KineticText';

function MagneticContactButton({ email, label }: { email: string; label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const prefersReduced = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.38);
    y.set(dy * 0.38);
  };

  const handlePointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      ref={ref}
      href={`mailto:${email}?subject=Internship%20Opportunity%20%E2%80%94%20Sanish%20Dalvi`}
      style={{ x: springX, y: springY }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileHover={prefersReduced ? undefined : { scale: 1.08 }}
      whileTap={prefersReduced ? undefined : { scale: 0.95 }}
      className="group inline-flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] p-3 text-center font-display text-xs font-bold tracking-tight text-[var(--accent-ink)] normal-case shadow-[0_0_32px_var(--glow)] transition-colors duration-200 hover:bg-[var(--ink)] hover:text-[var(--bg)] sm:h-32 sm:w-32 sm:text-sm"
    >
      <KineticText text={label} />
    </motion.a>
  );
}

export function Footer() {
  const { data } = usePortfolio();
  const prefersReduced = useReducedMotion();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <footer id="contact" className="relative z-10 overflow-hidden pt-14 pb-10 sm:pt-20">
      {/* Subtle radial glow behind the centered CTA */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 h-[380px] w-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,var(--glow)_0%,transparent_68%)] blur-2xl sm:h-[460px] sm:w-[700px]"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* Centered Oversized Split-Headline CTA with Magnetic Circular Button */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="pb-20 text-center sm:pb-28"
        >
          <span className="mb-6 inline-block font-mono text-xs font-medium tracking-wider text-[var(--accent)]">
            {data.sections.footer.eyebrow}
          </span>

          <h2 className="mx-auto max-w-5xl font-display text-[clamp(2rem,5.5vw,4.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] uppercase">
            <span className="block">{data.sections.footer.ctaLine1}</span>
            <span className="mt-2 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <span>{data.sections.footer.ctaLine2}</span>
              <MagneticContactButton
                email={data.brand.email}
                label={data.sections.footer.ctaButtonLabel || 'Get in Touch'}
              />
            </span>
          </h2>
        </motion.div>

        <CodeDivider className="mb-14" />

        {/* Clean 3-column footer grid */}
        <div className="grid grid-cols-1 gap-10 pb-14 sm:grid-cols-3">
          {/* Quick Links */}
          <div>
            <h3 className="mb-5 font-mono text-xs font-semibold tracking-wider text-[var(--accent)]">
              Quick links
            </h3>
            <ul className="space-y-3 font-display text-sm font-bold tracking-wide uppercase">
              {PORTFOLIO_DATA.footer.quickLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      if (link.href === '#home') {
                        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
                        return;
                      }
                      document
                        .querySelector(link.href)
                        ?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
                    }}
                    className="group inline-block text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                  >
                    <KineticText text={link.label} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Profiles */}
          <div>
            <h3 className="mb-5 font-mono text-xs font-semibold tracking-wider text-[var(--accent)]">
              Profiles
            </h3>
            <ul className="space-y-3 font-display text-sm font-bold tracking-wide uppercase">
              {data.socials.map((profile) => (
                <li key={`${profile.label}-${profile.href}`}>
                  <a
                    href={profile.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                  >
                    <KineticText text={profile.label} />
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Location & Status */}
          <div>
            <h3 className="mb-5 font-mono text-xs font-semibold tracking-wider text-[var(--accent)]">
              Location
            </h3>
            <div className="space-y-2.5 font-display text-sm font-semibold text-[var(--ink)]">
              <p>{data.brand.fullLocation}</p>
              <p className="font-mono text-xs font-normal text-[var(--ink-secondary)]">
                {data.sections.footer.universityTag}
              </p>
            </div>
          </div>
        </div>

        {/* Bold Direct Contact display lines */}
        <div className="space-y-2 pb-12">
          <div>
            <a
              href={`mailto:${data.brand.email}`}
              className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)] transition-colors hover:text-[var(--accent)] sm:text-2xl"
            >
              {data.brand.email}
            </a>
          </div>
          <div>
            <a
              href={`tel:${data.brand.phone.replace(/[^+\d]/g, '')}`}
              className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)] transition-colors hover:text-[var(--accent)] sm:text-2xl"
            >
              {data.brand.phone}
            </a>
          </div>
        </div>

        <CodeDivider className="mb-8" />

        {/* Bottom utility bar */}
        <div className="flex flex-col items-start justify-between gap-4 font-mono text-xs text-[var(--muted)] sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{data.brand.copyright}</span>
            <span aria-hidden="true">·</span>
            <span>{data.brand.builtWith}</span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex cursor-pointer items-center gap-2 font-semibold text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
          >
            <KineticText text="Back to Top" />
            <ArrowUp className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}

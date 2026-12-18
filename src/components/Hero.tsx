import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';
import { createLanyardAssets, ID_CARD_BG_COLOR } from '../utils/lanyardTextures';
import { KineticText } from './KineticText';
import Lanyard from './Lanyard';

interface HeroProps {
  theme: 'light' | 'dark';
}

export function Hero({ theme }: HeroProps) {
  const { data } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);
  const [lanyardAssets, setLanyardAssets] = useState({
    frontImage: '',
    backImage: '',
    strapImage: '',
    cardColor: ID_CARD_BG_COLOR,
    strapColor: '#141517',
  });

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    let active = true;
    createLanyardAssets({
      fullName: data.brand.fullName,
      handle: data.hero.idHandle,
      photoUrl: data.hero.idPhoto,
      accentHex: theme === 'dark' ? '#7AF298' : '#2563EB',
    }).then((assets) => {
      if (active) setLanyardAssets(assets);
    });
    return () => {
      active = false;
    };
  }, [data.brand.fullName, data.hero.idHandle, data.hero.idPhoto, theme]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const titleY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [0, -36]);
  const lanyardY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [0, -56]);
  const glowScale = useTransform(scrollYProgress, [0, 1], prefersReduced ? [1, 1] : [1, 1.12]);

  // Split full name so "DALVI" renders below "SANISH"
  const nameParts = data.brand.fullName.trim().split(/\s+/);
  const firstName = nameParts[0] || 'SANISH';
  const lastName = nameParts.slice(1).join(' ');

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative overflow-x-clip pt-24 pb-14 sm:pt-32 sm:pb-16 lg:flex lg:min-h-[100dvh] lg:flex-col lg:justify-between lg:pt-28 lg:pb-10"
    >
        {/* Subtle radial glow positioned behind the right-side Lanyard on desktop */}
        <motion.div
          style={{ scale: glowScale }}
          aria-hidden="true"
          className="pointer-events-none absolute top-[18%] left-1/2 h-[340px] w-[360px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,var(--glow)_0%,transparent_68%)] blur-2xl sm:h-[540px] sm:w-[680px] lg:left-[73%]"
        />

        {/* Full-hero Lanyard stage */}
        <motion.div
          style={{ y: lanyardY }}
          className="absolute inset-x-0 top-0 z-20 h-[620px] sm:h-[660px] lg:h-[100dvh]"
          aria-label={`Interactive 3D developer pass for ${data.brand.fullName}`}
        >
          <Lanyard
            frontImage={lanyardAssets.frontImage}
            backImage={lanyardAssets.backImage}
            strapImage={lanyardAssets.strapImage}
            cardColor={lanyardAssets.cardColor}
            strapColor={lanyardAssets.strapColor}
            orientation="portrait"
            finish="glossy"
            cornerRadius={0.28}
            size={isMobile ? 0.46 : 0.54}
            anchor={isMobile ? 'center' : 'right'}
            strapLength={isMobile ? 0.62 : 0.34}
            strapWidth={isMobile ? 0.64 : 0.72}
            metal="silver"
            gravity={1.08}
            damping={isMobile ? 0.62 : 0.5}
            elasticity={0.55}
            breeze={0}
            interactive
            intro
            lightSwing={isMobile}
          />
        </motion.div>

        <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-4 sm:px-10">
          {/* Top Metadata Row */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-30 mb-3 flex flex-wrap items-center justify-between gap-4 sm:mb-5"
          >
            <p className="font-display text-sm font-semibold tracking-tight text-[var(--ink)] sm:text-xl">
              {data.brand.roleEyebrow.includes('👋') ? (
                <>
                  <span>{data.brand.roleEyebrow.split('👋')[0]}</span>
                  <motion.span
                    aria-hidden="true"
                    className="inline-block origin-[70%_70%]"
                    animate={
                      prefersReduced
                        ? undefined
                        : { rotate: [0, 18, -10, 18, -4, 0] }
                    }
                    transition={{
                      duration: 1.4,
                      repeat: Infinity,
                      repeatDelay: 1.8,
                      ease: 'easeInOut',
                    }}
                  >
                    👋
                  </motion.span>
                  <span>{data.brand.roleEyebrow.split('👋').slice(1).join('👋')}</span>
                </>
              ) : (
                <span>{data.brand.roleEyebrow}</span>
              )}
            </p>
            <span className="hidden font-mono text-[11px] tracking-widest text-[var(--muted)] uppercase sm:inline-block lg:mr-32">
              {data.hero.portraitCaption}
            </span>
          </motion.div>

          {/* Left Content Column + Right Spacer */}
          <div className="grid flex-1 grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="relative z-30 flex h-full flex-col justify-between lg:col-span-7">
              <div className="overflow-hidden">
                <motion.h1
                  style={{ y: titleY }}
                  initial={prefersReduced ? false : { y: '105%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.78, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  className="text-left font-display text-[clamp(3.3rem,10.2vw,9rem)] font-bold leading-[0.88] tracking-[-0.048em] text-[var(--accent)] uppercase select-none"
                >
                  <span className="block">{firstName}</span>
                  {lastName && <span className="block">{lastName}</span>}
                </motion.h1>
              </div>

              {/* Intro + Contacts + Socials pinned cleanly near bottom */}
              <div className="pointer-events-auto mt-[420px] space-y-6 sm:mt-[450px] lg:mt-8">
                <motion.p
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-xl text-sm leading-[1.7] text-[var(--ink-secondary)] sm:text-base"
                >
                  {data.hero.intro}
                </motion.p>

                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-1 gap-6 border-t border-[var(--border)] pt-5 sm:grid-cols-2"
                >
                  {/* Direct Contacts */}
                  <div className="space-y-2">
                    <div className="flex items-baseline gap-3.5">
                      <span className="w-4 font-mono text-xs font-bold text-[var(--accent)]">E</span>
                      <a
                        href={`mailto:${data.brand.email}`}
                        className="font-display text-sm font-semibold text-[var(--ink)] transition-colors hover:text-[var(--accent)] sm:text-base"
                      >
                        {data.brand.email}
                      </a>
                    </div>

                    <div className="flex items-baseline gap-3.5">
                      <span className="w-4 font-mono text-xs font-bold text-[var(--accent)]">T</span>
                      <a
                        href={`tel:${data.brand.phone.replace(/[^+\d]/g, '')}`}
                        className="font-display text-sm font-semibold text-[var(--ink)] transition-colors hover:text-[var(--accent)] sm:text-base"
                      >
                        {data.brand.phone}
                      </a>
                    </div>

                    <div className="flex items-baseline gap-3.5">
                      <span className="w-4 font-mono text-xs font-bold text-[var(--accent)]">L</span>
                      <span className="font-display text-sm font-medium text-[var(--ink-secondary)] sm:text-base">
                        {data.brand.location}
                      </span>
                    </div>
                  </div>

                  {/* Slash-separated kinetic social links */}
                  <div className="flex flex-wrap items-end gap-x-5 gap-y-2 font-mono text-xs sm:text-sm">
                    {data.socials.map((social) => (
                      <a
                        key={`${social.label}-${social.href}`}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                      >
                        <span className="text-[var(--accent)]">/</span>
                        <KineticText text={social.label} />
                      </a>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Right Side Hint + Vertical SCROLL */}
            <div className="relative z-30 hidden lg:col-span-5 lg:flex lg:items-end lg:justify-between lg:pl-8">
              <span className="font-mono text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase select-none">
                CLICK OR DRAG PASS TO FLIP ↻
              </span>

              <a
                href={data.sections.gallery.visible ? '#gallery' : '#skills'}
                onClick={(e) => {
                  e.preventDefault();
                  const target = data.sections.gallery.visible ? '#gallery' : '#skills';
                  document
                    .querySelector(target)
                    ?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
                }}
                aria-label="Scroll to next section"
                className="pointer-events-auto flex shrink-0 flex-col items-center gap-3 font-mono text-[10px] tracking-[0.25em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent)]"
              >
                <span className="relative h-16 w-px overflow-hidden bg-[var(--border-strong)]" aria-hidden="true">
                  <motion.span
                    animate={prefersReduced ? undefined : { y: ['-100%', '100%'] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="block h-1/2 w-full bg-[var(--accent)]"
                  />
                </span>
                <span className="[writing-mode:vertical-rl]">SCROLL</span>
              </a>
            </div>
          </div>
        </div>
    </section>
  );
}

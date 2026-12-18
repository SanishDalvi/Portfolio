import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PORTFOLIO_DATA } from '../data/portfolio';
import FolderFloat from './FolderFloat';

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenResume: () => void;
}

const MENU_ITEMS = [
  ...PORTFOLIO_DATA.navLinks.map((item) => ({
    label: `${item.index} ${item.label}`,
    value: item.href,
  })),
  { label: 'Resume ↗', value: 'resume' },
];

export function Navbar({ theme, onToggleTheme, onOpenResume }: NavbarProps) {
  const { data } = usePortfolio();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const handleSelect = (value: string) => {
    if (value === 'resume') {
      onOpenResume();
      return;
    }
    const target = document.querySelector(value);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isDark = theme === 'dark';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 w-full bg-transparent">
      <div className="mx-auto flex max-w-[1440px] items-start justify-between px-4 pt-3.5 sm:px-10 sm:pt-5">
        {/* Left: Bold Wordmark */}
        <div className="pointer-events-auto flex items-center pt-1.5">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-xs font-bold tracking-[0.02em] text-[var(--ink)] uppercase transition-colors hover:text-[var(--accent)] sm:text-base"
          >
            {data.brand.fullName}
          </a>
        </div>

        {/* Right: Theme toggle + Click-to-open & click-to-close FolderFloat ("Menu" only) */}
        <div className="pointer-events-auto flex items-start gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className="mt-1 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/85 text-[var(--ink)] backdrop-blur-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:h-10 sm:w-10"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <FolderFloat
            items={MENU_ITEMS}
            label="Menu"
            showSublabel={false}
            trigger="click"
            direction="down"
            align="right"
            closeOnSelect
            physics
            drift={0.45}
            onSelect={handleSelect}
            folderColor={isDark ? '#25282B' : '#1E3A8A'}
            frontColor={isDark ? '#32363B' : '#2563EB'}
            paperColor={isDark ? '#7AF298' : '#FFFFFF'}
            itemColor={isDark ? '#7AF298' : '#2563EB'}
            itemTextColor={isDark ? '#111111' : '#FFFFFF'}
            labelColor="#FFFFFF"
            width={isMobile ? 92 : 106}
            height={isMobile ? 64 : 74}
            radius={11}
            spread={isMobile ? 115 : 150}
            lift={isMobile ? 14 : 16}
            tilt={6}
            flapAngle={34}
            restAngle={14}
            openDuration={480}
            stagger={38}
            bounce={0.28}
          />
        </div>
      </div>
    </header>
  );
}

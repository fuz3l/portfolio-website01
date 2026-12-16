'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Snowfall } from 'falling-snow/react';

const STORAGE_KEY = 'winter-mode';

function applyWinterTheme(enabled) {
  document.documentElement.classList.toggle('dark', enabled);
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', enabled ? 'dark' : 'light');
  }
}

export default function WinterMode() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isWinter, setIsWinter] = useState(true);

  useEffect(() => {
    let initial = true;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      initial = saved !== 'off';
    } catch {
      initial = document.documentElement.classList.contains('dark');
    }

    setIsWinter(initial);
    applyWinterTheme(initial);
    setMounted(true);

    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY) {
        const next = event.newValue !== 'off';
        setIsWinter(next);
        applyWinterTheme(next);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleWinterMode = () => {
    const next = !isWinter;
    setIsWinter(next);
    applyWinterTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  };

  if (!mounted || pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      {isWinter && (
        <Snowfall
          fullScreen
          flake="mixed"
          count={120}
          speed={0.85}
          wind={0.18}
          size={[2.5, 13]}
          colors={['#ffffff', '#eaf4ff', '#d6ecff']}
          opacity={[0.25, 0.82]}
          depth={1}
          zIndex={40}
        />
      )}

      <div className="fixed top-4 right-4 sm:top-5 sm:right-6 z-50">
        <button
          type="button"
          role="switch"
          aria-checked={isWinter}
          aria-label={
            isWinter
              ? 'Winter mode on. Turn off winter mode and switch to light theme'
              : 'Winter mode off. Turn on winter mode and switch to dark theme'
          }
          title={isWinter ? 'Winter Mode: On' : 'Winter Mode: Off'}
          onClick={toggleWinterMode}
          className={`winter-apple-pill group inline-flex items-center gap-2 sm:gap-2.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 backdrop-blur-xl transition-all duration-300 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] focus-visible:ring-offset-2 ${
            isWinter
              ? 'bg-[#151a24]/75 hover:bg-[#1b2230]/85 text-white border border-white/15 shadow-[0_8px_30px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] focus-visible:ring-offset-[#0b0e14]'
              : 'bg-white/75 hover:bg-white/90 text-zinc-900 border border-black/10 shadow-[0_6px_24px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.85)] focus-visible:ring-offset-[#f5f4f2]'
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`w-4 h-4 shrink-0 transition-colors duration-300 motion-reduce:transition-none ${
              isWinter
                ? 'text-sky-300 drop-shadow-[0_0_6px_rgba(125,211,252,0.45)]'
                : 'text-zinc-500 group-hover:text-zinc-700'
            }`}
          >
            <path d="M12 2v20M4.93 7l14.14 10M19.07 7L4.93 17" />
            <path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 10.5L7.5 10l-1-3M19.5 10.5L16.5 10l1-3M4.5 13.5L7.5 14l-1 3M19.5 13.5L16.5 14l1 3" />
          </svg>

          <span className="hidden sm:inline text-[13px] font-medium tracking-[-0.01em] select-none">
            Winter
          </span>

          <span
            aria-hidden="true"
            className={`winter-apple-track relative inline-flex items-center w-[38px] h-[22px] p-[2px] shrink-0 transition-colors duration-300 motion-reduce:transition-none ${
              isWinter
                ? 'bg-[#0A84FF] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)]'
                : 'bg-zinc-900/15 shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)]'
            }`}
          >
            <span
              className={`winter-apple-thumb block w-[18px] h-[18px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.28),0_1px_1px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
                isWinter ? 'translate-x-[16px]' : 'translate-x-0'
              }`}
            />
          </span>
        </button>
      </div>
    </>
  );
}

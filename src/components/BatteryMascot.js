'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const MASCOT_SRC = encodeURI('/Cute Floppy Disk Pixel Art Sticker _ Retro Tech Mascot.png');

function detectOS() {
  if (typeof navigator === 'undefined') return null;

  const uaDataPlatform = navigator.userAgentData?.platform || '';
  const platform = navigator.platform || '';
  const ua = navigator.userAgent || '';

  // Check iOS first (including modern iPadOS reporting MacIntel with touch points)
  if (
    /iPad|iPhone|iPod/i.test(ua) ||
    /iOS/i.test(uaDataPlatform) ||
    ((/Mac/i.test(platform) || /Mac/i.test(uaDataPlatform)) && navigator.maxTouchPoints > 1)
  ) {
    return 'iOS';
  }

  if (/Android/i.test(ua) || /Android/i.test(uaDataPlatform)) {
    return 'Android';
  }

  if (/Mac/i.test(uaDataPlatform) || /Mac/i.test(platform) || /Macintosh|Mac OS X/i.test(ua)) {
    return 'Mac';
  }

  if (/Win/i.test(uaDataPlatform) || /Win/i.test(platform) || /Windows/i.test(ua)) {
    return 'Windows';
  }

  if (/CrOS/i.test(ua)) {
    return 'Chromebook';
  }

  if (/Linux/i.test(uaDataPlatform) || /Linux/i.test(platform) || /Linux/i.test(ua)) {
    return 'Linux';
  }

  return null;
}

export default function BatteryMascot() {
  const pathname = usePathname();
  const [batteryState, setBatteryState] = useState({
    supported: false,
    levelPercent: null,
    charging: false,
  });
  const [osName, setOsName] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setOsName(detectOS());

    if (typeof navigator === 'undefined' || typeof navigator.getBattery !== 'function') {
      return;
    }

    let batteryRef = null;
    let active = true;

    const syncBattery = () => {
      if (!active || !batteryRef) return;
      const levelPercent = Math.round(batteryRef.level * 100);
      setBatteryState({
        supported: true,
        levelPercent,
        charging: Boolean(batteryRef.charging),
      });
    };

    navigator
      .getBattery()
      .then((battery) => {
        if (!active) return;
        batteryRef = battery;
        syncBattery();
        battery.addEventListener('levelchange', syncBattery);
        battery.addEventListener('chargingchange', syncBattery);
      })
      .catch(() => {
        // Ignore if Battery Status API is blocked by browser/permissions policy
      });

    return () => {
      active = false;
      if (batteryRef) {
        batteryRef.removeEventListener('levelchange', syncBattery);
        batteryRef.removeEventListener('chargingchange', syncBattery);
      }
    };
  }, []);

  if (
    pathname?.startsWith('/admin') ||
    dismissed ||
    !batteryState.supported ||
    batteryState.levelPercent === null ||
    batteryState.levelPercent > 20
  ) {
    return null;
  }

  const greeting = osName ? `Hey ${osName} user,` : 'Hey there,';
  const promptText = batteryState.charging
    ? `your battery is at ${batteryState.levelPercent}% (charging) — keep it plugged in for a bit!`
    : `your battery is at ${batteryState.levelPercent}%! Please plug in and charge your device.`;

  return (
    <aside
      role="status"
      aria-live="polite"
      aria-label="Low battery reminder"
      className="fixed bottom-16 left-3 right-3 sm:left-auto sm:right-6 sm:bottom-20 z-40 sm:w-[320px] max-w-sm mx-auto sm:mx-0 pointer-events-auto"
    >
      <div className="relative flex items-center gap-3 p-2.5 sm:p-3 bg-white/95 dark:bg-[#111622]/95 text-zinc-900 dark:text-zinc-100 border border-black/15 dark:border-white/15 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.5)]">
        <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 bg-white border border-black/10 dark:border-white/15 p-1 flex items-center justify-center">
          <img
            src={MASCOT_SRC}
            alt="Cute floppy disc mascot"
            width={56}
            height={56}
            className="w-full h-full object-contain select-none"
            style={{ imageRendering: 'pixelated' }}
          />
        </div>

        <div className="min-w-0 flex-1 pr-5">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span
              aria-hidden="true"
              className={`inline-block w-1.5 h-1.5 ${
                batteryState.charging
                  ? 'bg-amber-500'
                  : 'bg-rose-500 animate-pulse motion-reduce:animate-none'
              }`}
            />
            <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              {batteryState.charging
                ? `Charging · ${batteryState.levelPercent}%`
                : `Low Battery · ${batteryState.levelPercent}%`}
            </span>
          </div>

          <p className="text-xs sm:text-[13px] leading-snug text-zinc-800 dark:text-zinc-200">
            <span className="font-semibold text-zinc-950 dark:text-white">{greeting}</span>{' '}
            {promptText}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss low battery reminder"
          className="absolute top-1.5 right-1.5 w-6 h-6 inline-flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <svg
            aria-hidden="true"
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          >
            <path d="M2 2l8 8M10 2l-8 8" />
          </svg>
        </button>
      </div>
    </aside>
  );
}

"use client";

import { Logo } from "./Logo";

export function IconSound({ on }: { on: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
      {on ? <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
    </svg>
  );
}

export function IconTheme({ dark }: { dark: boolean }) {
  return dark ? (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  ) : (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" />
    </svg>
  );
}

interface Props {
  onBack?: () => void;
  onHelp?: () => void;
  sound: boolean;
  onSound: () => void;
  dark: boolean;
  onTheme: () => void;
}

export function TopBar({ onBack, onHelp, sound, onSound, dark, onTheme }: Props) {
  return (
    <header className="flex h-14 items-center justify-between">
      <div className="flex w-[96px] items-center">
        {onBack ? (
          <button className="icon-btn -ml-2" onClick={onBack} aria-label="Back to home">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
        ) : onHelp ? (
          <button className="icon-btn -ml-2" onClick={onHelp} aria-label="How to play">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><circle cx="12" cy="12" r="9.5" /><path d="M9.5 9.3a2.6 2.6 0 015 .9c0 1.7-2.5 2.2-2.5 3.8" /><circle cx="12" cy="17.3" r="0.6" fill="currentColor" /></svg>
          </button>
        ) : null}
      </div>
      {onBack ? <Logo size="sm" /> : <span />}
      <div className="flex w-[96px] items-center justify-end">
        <button className="icon-btn" onClick={onSound} aria-label={sound ? "Mute sound" : "Turn sound on"} aria-pressed={sound}>
          <IconSound on={sound} />
        </button>
        <button className="icon-btn -mr-2" onClick={onTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
          <IconTheme dark={dark} />
        </button>
      </div>
    </header>
  );
}

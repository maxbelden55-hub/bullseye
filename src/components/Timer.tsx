"use client";

import { SECONDS_PER_QUESTION } from "@/lib/config";

/** Countdown pill plus a draining bar. `remaining` is in seconds. */
export function TimerBar({ remaining, stopped }: { remaining: number; stopped?: boolean }) {
  const frac = Math.max(0, Math.min(1, remaining / SECONDS_PER_QUESTION));
  const low = remaining <= 10;
  const color = low ? "var(--red)" : "var(--ink)";
  return (
    <div className="flex items-center gap-2" role="timer" aria-label={`${Math.ceil(remaining)} seconds left`}>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full"
          style={{ width: `${frac * 100}%`, background: color, transition: stopped ? "none" : "width 0.1s linear, background-color 0.3s" }}
        />
      </div>
      <span className="tabular w-10 text-right text-sm font-black" style={{ color }}>
        {Math.max(0, Math.ceil(remaining))}s
      </span>
    </div>
  );
}

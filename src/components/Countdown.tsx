"use client";

import { useEffect, useState } from "react";
import { msUntilNextChallenge } from "@/lib/daily";

function fmt(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((n) => String(n).padStart(2, "0")).join(":");
}

export function Countdown({ onRollover, compact }: { onRollover?: () => void; compact?: boolean }) {
  const [ms, setMs] = useState(() => msUntilNextChallenge());
  useEffect(() => {
    const t = setInterval(() => {
      const next = msUntilNextChallenge();
      setMs((prev) => {
        if (next > prev + 1000) onRollover?.();
        return next;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [onRollover]);
  return (
    <div className="text-center">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted">Next challenge in</div>
      <div className={`tabular font-black tracking-tight ${compact ? "text-2xl" : "text-3xl"}`}>{fmt(ms)}</div>
      {!compact && <div className="mt-0.5 text-xs text-muted">New questions every day at midnight, your local time</div>}
    </div>
  );
}

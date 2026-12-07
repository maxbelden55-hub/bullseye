"use client";

import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { formatError, formatNumber, reactionFor } from "@/lib/scoring";
import type { PublicQuestion, RoundResult } from "@/lib/types";
import { ZONE_COLOR } from "./ProgressDots";

export function formatAnswer(q: Pick<PublicQuestion, "prefix" | "unit">, n: number) {
  const unit = q.unit === "%" ? "%" : q.unit ? ` ${q.unit}` : "";
  return `${q.prefix ?? ""}${formatNumber(n)}${unit}`;
}

export function ScoreReveal({ q, r, isLast, onNext, reduced }: { q: PublicQuestion; r: RoundResult; isLast: boolean; onNext: () => void; reduced?: boolean }) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const t = setTimeout(() => btn.current?.focus({ preventScroll: true }), 150);
    return () => clearTimeout(t);
  }, []);

  const color = r.zone === "white" || r.zone === "miss" ? "var(--ink)" : r.zone === "black" ? "var(--ink)" : ZONE_COLOR[r.zone];
  const reaction = reactionFor(r);
  return (
    <motion.section
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="card w-full p-4 sm:p-5"
      aria-live="polite"
    >
      <p className="line-clamp-2 text-sm font-semibold text-muted">{q.question}</p>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase tracking-wider text-muted">{r.reveal.approximate ? "Answer (about)" : "Answer"}</div>
          <div className="tabular break-words text-[2.4rem] font-black leading-none tracking-tight sm:text-[2.7rem]">{formatAnswer(q, r.answer)}</div>
        </div>
        <div className="shrink-0 text-right text-xl font-black leading-tight tracking-tight" style={{ color }}>
          {reaction}
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-bg p-2.5 text-center">
        <div className="min-w-0">
          <dt className="text-[0.7rem] font-bold uppercase tracking-wide text-muted">Your guess</dt>
          <dd className="tabular truncate text-lg font-extrabold">{r.noGuess ? "—" : `${q.prefix ?? ""}${formatNumber(r.guess)}`}</dd>
        </div>
        <div>
          <dt className="text-[0.7rem] font-bold uppercase tracking-wide text-muted">{r.noGuess ? "Time" : "Off by"}</dt>
          <dd className="tabular text-lg font-extrabold">{r.noGuess ? "Up!" : formatError(r.error)}</dd>
        </div>
        <div>
          <dt className="text-[0.7rem] font-bold uppercase tracking-wide text-muted">Points</dt>
          <dd className="tabular text-lg font-extrabold">+{r.points}</dd>
        </div>
      </dl>

      {r.crowd && (
        <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold">
          <svg width="16" height="16" viewBox="-8 -8 16 16" aria-hidden="true">
            <circle r="7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2.4 1.8" />
          </svg>
          <span>
            Typical guess: {q.prefix ?? ""}
            {formatNumber(r.crowd.median)} <span className="font-normal text-muted">({r.crowd.count === 1 ? "1 other player" : `${formatNumber(r.crowd.count)} other players`})</span>
          </span>
        </p>
      )}
      {r.seconds !== undefined && (
        <p className="mt-2 text-xs font-semibold text-muted">
          {r.timedOut ? (r.noGuess ? "The clock ran out before you threw." : "The clock ran out, so your typed guess was thrown.") : `Thrown in ${r.seconds.toFixed(1)}s`}
        </p>
      )}
      <p className="mt-3 text-[0.97rem] leading-relaxed">
        <span className="font-bold">Did you know? </span>
        {r.reveal.fact}
      </p>
      <a href={r.reveal.source.url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs font-medium text-muted underline decoration-dotted underline-offset-2">
        Source: {r.reveal.source.name}
      </a>

      <button ref={btn} className="btn btn-secondary mt-4 w-full text-lg" onClick={onNext}>
        {isLast ? "See results" : "Next question"}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </button>
    </motion.section>
  );
}

"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { client, type FinishResponse } from "@/lib/client";
import { MAX_SCORE, rankFor } from "@/lib/config";
import { padNumber } from "@/lib/daily";
import { dartPosition, formatNumber } from "@/lib/scoring";
import { copyText, dartsLine, shareText, siteUrl } from "@/lib/share";
import type { DailyStats, PracticeStats } from "@/lib/storage";
import type { PublicQuestion, RoundResult } from "@/lib/types";
import { Countdown } from "./Countdown";
import { Dartboard } from "./Dartboard";
import { Leaderboard } from "./Leaderboard";
import { ZoneDot } from "./ProgressDots";
import { formatAnswer } from "./ScoreReveal";
import { ShareImageModal } from "./ShareImage";
import { StatsGrid } from "./Stats";

interface Props {
  mode: "daily" | "practice";
  number?: number;
  results: RoundResult[];
  questions: PublicQuestion[];
  dailyStats?: DailyStats;
  practiceStats?: PracticeStats;
  onPractice: () => void;
  onHome: () => void;
  reduced: boolean;
  friendScore?: number | null;
  hard?: boolean;
  themeName?: string;
  /** Daily only: the challenge date, and whether shared scores are available. */
  day?: string;
  online?: boolean;
}

export function FinalResults({ mode, number, results, questions, dailyStats, practiceStats, onPractice, onHome, reduced, friendScore, hard, themeName, day, online }: Props) {
  const score = results.reduce((a, r) => a + r.points, 0);
  const rank = rankFor(Math.round((score / Math.max(1, results.length * 100)) * MAX_SCORE));
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const [imageOpen, setImageOpen] = useState(false);
  const imageOpts = useMemo(() => ({ results, number, practice: mode === "practice", hard, theme: themeName, url: siteUrl() }), [results, number, mode, hard, themeName]);
  const text = useMemo(() => shareText({ number, results, practice: mode === "practice", hard, theme: themeName }), [number, results, mode, hard, themeName]);
  const [finish, setFinish] = useState<FinishResponse | null>(null);
  const [boardKey, setBoardKey] = useState(0);
  const social = mode === "daily" && !!online && !!day;
  useEffect(() => {
    if (!social) return;
    let live = true;
    client
      .finishDaily(day!, !!hard)
      .then((f) => {
        if (!live) return;
        setFinish(f);
        setBoardKey((k) => k + 1);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [social, day, hard]);
  const qById = new Map(questions.map((q) => [q.id, q]));

  const darts = results.map((r, i) => ({ key: `${r.id}-${i}`, ...dartPosition(r), label: i + 1, pin: true }));
  const isBest = mode === "daily" ? dailyStats && dailyStats.best === score && dailyStats.played > 0 : practiceStats && practiceStats.best === score;

  const share = async () => {
    const ok = await copyText(text);
    setCopied(ok ? "ok" : "fail");
    if (ok) setTimeout(() => setCopied("idle"), 2200);
  };

  const stats =
    mode === "daily" && dailyStats
      ? [
          { label: "Personal best", value: dailyStats.best },
          { label: "Day streak", value: dailyStats.currentStreak },
          { label: "Average", value: dailyStats.played ? Math.round(dailyStats.totalScore / dailyStats.played) : 0 },
          { label: "Played", value: dailyStats.played },
        ]
      : practiceStats
        ? [
            { label: "Practice best", value: practiceStats.best },
            { label: "Average", value: practiceStats.played ? Math.round(practiceStats.totalScore / practiceStats.played) : 0 },
            { label: "Rounds played", value: practiceStats.played },
          ]
        : [];

  return (
    <div className="space-y-4">
      <motion.section className="card overflow-hidden p-5 text-center" initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-sm font-bold uppercase tracking-wider text-muted">{mode === "daily" ? `Challenge #${padNumber(number ?? 0)}` : "Practice round"}
          {themeName ? ` · ${themeName}` : ""}
          {hard ? " · Hard mode" : ""}</div>
        <div className="mt-1 flex items-baseline justify-center gap-1">
          <motion.span
            className="tabular text-[4.2rem] font-black leading-none tracking-tighter"
            initial={reduced ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
          >
            {score}
          </motion.span>
          <span className="text-2xl font-bold text-muted">/{results.length * 100}</span>
        </div>
        <div className="mt-1 text-2xl font-black tracking-tight text-red">{rank.name}</div>
        <div className="text-sm text-muted">{rank.blurb}</div>
        {isBest && <div className="mx-auto mt-2 inline-block rounded-full bg-gold px-3 py-1 text-xs font-black uppercase tracking-wider text-[#24211e]">New personal best</div>}
        {friendScore != null && mode === "daily" && (
          <div className="mt-2 text-sm font-bold">
            {score > friendScore ? `You beat your friend's ${friendScore}!` : score === friendScore ? `Dead heat with your friend's ${friendScore}.` : `Your friend scored ${friendScore}. So close.`}
          </div>
        )}

        {finish && (
          <div className="mt-3 rounded-2xl bg-bg px-4 py-3">
            {finish.percentile === null ? (
              <div className="text-base font-black">You&apos;re the first to finish today!</div>
            ) : (
              <div className="text-base font-black">
                You beat <span className="text-red">{finish.percentile}%</span> of players today
              </div>
            )}
            <div className="text-xs font-semibold text-muted">
              #{finish.rank} of {finish.players} player{finish.players === 1 ? "" : "s"} so far
              {finish.score !== score ? ` · official score ${finish.score}` : ""}
            </div>
          </div>
        )}

        <div className="mx-auto mt-4 w-full max-w-[290px]">
          <Dartboard darts={darts} reduced title="All your darts, numbered by round" />
        </div>
        <div className="mt-3 text-2xl tracking-[0.15em]" aria-label="Your darts by color">
          {dartsLine(results)}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button className="btn btn-primary w-full" onClick={share}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M16 6l-4-4-4 4M12 2v14" /></svg>
            {copied === "ok" ? "Copied!" : "Share results"}
          </button>
          <button className="btn btn-secondary w-full" onClick={() => setImageOpen(true)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></svg>
            Share image
          </button>
          <button className="btn btn-ghost w-full underline decoration-dotted underline-offset-4" onClick={onPractice}>
            {mode === "daily" ? "Play practice" : "Practice again"}
          </button>
        </div>
        {copied === "fail" && (
          <div className="mt-3 text-left">
            <div className="mb-1 text-xs font-semibold text-muted">Copy this to share:</div>
            <textarea readOnly value={text} rows={8} className="w-full rounded-xl bg-bg p-3 font-mono text-sm" onFocus={(e) => e.currentTarget.select()} />
          </div>
        )}
      </motion.section>

      <ShareImageModal open={imageOpen} onClose={() => setImageOpen(false)} opts={imageOpts} text={text} />

      {social && <Leaderboard day={day!} refreshKey={boardKey} />}

      {stats.length > 0 && (
        <section className="card p-4">
          <StatsGrid items={stats} />
        </section>
      )}

      <section className="card p-4">
        <h3 className="mb-2 text-lg font-black tracking-tight">Your throws</h3>
        <ol className="divide-y divide-line">
          {results.map((r, i) => {
            const q = qById.get(r.id);
            return (
              <li key={r.id} className="flex items-center gap-3 py-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-2 text-sm font-black">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-2 text-sm font-semibold leading-snug">{q?.question}</div>
                  <div className="tabular text-xs text-muted">
                    You: {r.noGuess ? "no guess" : `${q?.prefix ?? ""}${formatNumber(r.guess)}`} · Answer: {q ? formatAnswer(q, r.answer) : r.answer}
                    {r.seconds !== undefined && ` · ${r.timedOut ? "time's up" : `${Math.round(r.seconds)}s`}`}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <ZoneDot zone={r.zone} exact={r.exact} size={12} />
                  <span className="tabular w-9 text-right text-lg font-black">{r.points}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="card p-4">
        <Countdown compact />
        <button className="btn btn-ghost mt-2 w-full" onClick={onHome}>
          Back to home
        </button>
      </section>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { MAX_SCORE, ROUNDS } from "@/lib/config";
import { formatChallengeDate, padNumber } from "@/lib/daily";
import type { DailyStats, GameState } from "@/lib/storage";
import { Countdown } from "./Countdown";
import { HeroBoard } from "./HeroBoard";
import { Logo } from "./Logo";
import { HardModeToggle } from "./HardModeToggle";
import { StatsGrid } from "./Stats";

interface Props {
  day: string;
  number: number;
  daily: GameState | null;
  stats: DailyStats;
  reduced: boolean;
  friend: { number: number; score: number } | null;
  onPlay: () => void;
  onPractice: () => void;
  onHelp: () => void;
  onRollover: () => void;
  hardMode: boolean;
  onHardMode: (v: boolean) => void;
  themeName?: string;
  onLeaderboard?: () => void;
}

export function Home({ day, number, daily, stats, reduced, friend, onPlay, onPractice, onHelp, onRollover, hardMode, onHardMode, themeName, onLeaderboard }: Props) {
  const score = daily?.results.reduce((a, r) => a + r.points, 0) ?? 0;
  const label = daily?.done ? `See today's results · ${score}` : daily && daily.results.length > 0 ? `Continue · round ${Math.min(daily.index + 1, ROUNDS)}/${ROUNDS}` : "Play daily challenge";
  const avg = stats.played ? Math.round(stats.totalScore / stats.played) : 0;

  return (
    <div className="flex flex-col items-center text-center">
      <motion.div initial={reduced ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mt-1">
        <Logo size="lg" />
      </motion.div>
      <div className="mt-2 text-sm font-semibold text-muted">
        <span className="font-black text-ink">#{padNumber(number)}</span> · {formatChallengeDate(day)}
      </div>
      {themeName && (
        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-blue px-3 py-1 text-sm font-bold text-white">
          <span aria-hidden="true">★</span> Today&apos;s theme: {themeName}
        </div>
      )}

      {friend && (
        <div className="mt-3 w-full rounded-2xl bg-gold/25 px-4 py-2.5 text-sm font-semibold" style={{ boxShadow: "inset 0 0 0 2px var(--gold)" }}>
          {friend.number === number ? (
            <>A friend scored <b>{friend.score}/{MAX_SCORE}</b> on today&apos;s challenge. Can you beat it?</>
          ) : (
            <>A friend scored <b>{friend.score}/{MAX_SCORE}</b> on challenge #{padNumber(friend.number)}. Try today&apos;s and send yours back.</>
          )}
        </div>
      )}

      <div className="my-5 w-[min(78vw,320px)]">
        <HeroBoard reduced={reduced} />
      </div>

      <p className="mb-4 max-w-[30ch] text-balance text-[1.05rem] font-semibold leading-snug">
        {ROUNDS} number questions. Guess close, land closer to the bullseye.
      </p>

      <div className="grid w-full gap-3">
        <button className="btn btn-primary w-full text-lg" onClick={onPlay}>
          {label}
        </button>
        <button className="btn btn-secondary w-full text-lg" onClick={onPractice}>
          Unlimited practice
        </button>
        {onLeaderboard && (
          <button className="btn btn-ghost w-full font-bold underline decoration-dotted underline-offset-4" onClick={onLeaderboard}>
            Leaderboard
          </button>
        )}
        <HardModeToggle on={hardMode} onChange={onHardMode} note={daily && daily.results.length > 0 && !daily.done ? `Today's game is already in ${daily.hard ? "hard" : "normal"} mode.` : undefined} />
        <button className="btn btn-ghost mx-auto text-sm font-semibold text-muted underline decoration-dotted underline-offset-4" onClick={onHelp}>
          How to play
        </button>
      </div>

      <section className="card mt-4 w-full p-4">
        <h2 className="mb-3 text-left text-sm font-black uppercase tracking-wider text-muted">Your stats</h2>
        <StatsGrid
          items={[
            { label: "Played", value: stats.played },
            { label: "Average", value: avg },
            { label: "Best", value: stats.best },
            { label: "Streak", value: stats.currentStreak },
            { label: "Max streak", value: stats.maxStreak },
          ]}
        />
        {stats.history.length > 0 && <History history={stats.history} />}
      </section>

      <div className="card mt-4 w-full p-4">
        <Countdown onRollover={onRollover} />
      </div>
    </div>
  );
}

function History({ history }: { history: DailyStats["history"] }) {
  const last = history.slice(-14);
  return (
    <div className="mt-4">
      <div className="mb-1.5 text-left text-xs font-semibold text-muted">Last {last.length} daily scores</div>
      <div className="flex h-16 items-end gap-1">
        {last.map((h) => (
          <div key={h.day} className="flex flex-1 flex-col items-center justify-end" title={`#${h.number}: ${h.score}`}>
            <div className="w-full max-w-5 rounded-t-md bg-red" style={{ height: `${Math.max(4, (h.score / MAX_SCORE) * 100)}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

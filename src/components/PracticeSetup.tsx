"use client";

import type { PracticeFilter } from "@/lib/api-types";
import { CATEGORY_LIST } from "@/lib/catalog";
import { matchesFilter } from "@/lib/practice";
import { ROUNDS } from "@/lib/config";
import type { PracticeStats } from "@/lib/storage";
import type { Category, Difficulty } from "@/lib/types";
import { HardModeToggle } from "./HardModeToggle";
import { StatsGrid } from "./Stats";

const DIFFS: (Difficulty | "any")[] = ["any", "easy", "medium", "hard"];

export function PracticeSetup({ filter, setFilter, stats, onStart, hardMode, onHardMode, counts }: { counts: { category: Category; difficulty: Difficulty }[] | null; filter: PracticeFilter; setFilter: (f: PracticeFilter) => void; stats: PracticeStats; onStart: () => void; hardMode: boolean; onHardMode: (v: boolean) => void }) {
  const pool = counts ? counts.filter((c) => matchesFilter(c, filter)).length : null;
  const cats = CATEGORY_LIST.filter((c) => !counts || counts.some((x) => x.category === c));
  const toggle = (c: Category) =>
    setFilter({ ...filter, categories: filter.categories.includes(c) ? filter.categories.filter((x) => x !== c) : [...filter.categories, c] });

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h1 className="text-3xl font-black tracking-tight">Unlimited practice</h1>
        <p className="mt-1 text-muted">Random sets of {ROUNDS}. Practice scores don&apos;t affect your daily stats.</p>
      </div>

      <section className="card p-4">
        <h2 className="mb-2 text-sm font-black uppercase tracking-wider text-muted">Categories</h2>
        <div className="flex flex-wrap gap-2">
          <Chip active={filter.categories.length === 0} onClick={() => setFilter({ ...filter, categories: [] })}>
            All
          </Chip>
          {cats.map((c) => (
            <Chip key={c} active={filter.categories.includes(c)} onClick={() => toggle(c)}>
              {c}
            </Chip>
          ))}
        </div>
        <h2 className="mb-2 mt-4 text-sm font-black uppercase tracking-wider text-muted">Difficulty</h2>
        <div className="grid grid-cols-4 gap-1 rounded-full bg-bg p-1">
          {DIFFS.map((d) => (
            <button
              key={d}
              onClick={() => setFilter({ ...filter, difficulty: d })}
              className="min-h-[40px] rounded-full text-sm font-bold capitalize transition-colors"
              style={filter.difficulty === d ? { background: "var(--ink)", color: "var(--bg)" } : undefined}
              aria-pressed={filter.difficulty === d}
            >
              {d}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">
          {pool === null ? "Counting questions…" : `${pool} question${pool === 1 ? "" : "s"} match.${pool < ROUNDS && pool > 0 ? ` Rounds will be shorter than ${ROUNDS}.` : ""}`}
        </p>
        <div className="mt-3">
          <HardModeToggle on={hardMode} onChange={onHardMode} />
        </div>
        <button className="btn btn-primary mt-3 w-full text-lg" disabled={pool === 0 || pool === null} onClick={onStart}>
          Start practice
        </button>
      </section>

      <section className="card p-4">
        <h2 className="mb-3 text-sm font-black uppercase tracking-wider text-muted">Practice stats</h2>
        <StatsGrid
          items={[
            { label: "Rounds", value: stats.played },
            { label: "Average", value: stats.played ? Math.round(stats.totalScore / stats.played) : 0 },
            { label: "Best", value: stats.best },
            { label: "Bullseyes", value: stats.bullseyes },
          ]}
        />
      </section>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className="min-h-[38px] rounded-full px-3.5 text-sm font-bold transition-colors"
      style={active ? { background: "var(--ink)", color: "var(--bg)" } : { boxShadow: "inset 0 0 0 2px var(--line)" }}
    >
      {children}
    </button>
  );
}

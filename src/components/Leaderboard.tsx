"use client";

import { useCallback, useEffect, useState } from "react";
import { client, type Leaderboard as Board, type LeaderRow } from "@/lib/client";

type Tab = "today" | "week" | "allTime" | "streaks";
const TABS: { id: Tab; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "allTime", label: "All-time" },
  { id: "streaks", label: "Streaks" },
];

/** Shared leaderboards plus the optional username. Hidden when the site has no database. */
export function Leaderboard({ day, refreshKey = 0 }: { day: string; refreshKey?: number }) {
  const [board, setBoard] = useState<Board | null | undefined>(undefined);
  const [tab, setTab] = useState<Tab>("today");
  const load = useCallback(() => {
    client
      .leaderboard(day)
      .then(setBoard)
      .catch(() => setBoard(null));
  }, [day]);
  useEffect(load, [load, refreshKey]);

  if (board === null) return null;
  if (board === undefined) return <section className="card h-40 animate-pulse p-4" aria-label="Loading leaderboard" />;

  const rows = board[tab];
  return (
    <section className="card p-4">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h3 className="text-lg font-black tracking-tight">Leaderboard</h3>
        <span className="text-xs font-semibold text-muted">
          {board.players} player{board.players === 1 ? "" : "s"} today
        </span>
      </div>
      <div className="mb-3 grid grid-cols-4 gap-1 rounded-full bg-bg p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            aria-pressed={tab === t.id}
            className="min-h-[36px] rounded-full text-xs font-bold sm:text-sm"
            style={tab === t.id ? { background: "var(--ink)", color: "var(--bg)" } : undefined}
          >
            {t.label}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted">{tab === "today" ? "Nobody has finished today's challenge yet." : "No scores yet."}</p>
      ) : (
        <ol className="divide-y divide-line">
          {rows.map((r, i) => (
            <Row key={`${r.rank}-${r.name}-${i}`} r={r} gap={i > 0 && r.rank > rows[i - 1].rank + 1 && !!r.you} unit={tab === "streaks" ? "" : " pts"} />
          ))}
        </ol>
      )}
      <NameForm current={board.username} onSaved={load} />
    </section>
  );
}

function Row({ r, gap, unit }: { r: LeaderRow; gap: boolean; unit: string }) {
  return (
    <li className="flex items-center gap-3 py-2" style={gap ? { borderTop: "2px dashed var(--line)" } : undefined}>
      <span
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-black"
        style={r.rank === 1 ? { background: "var(--gold)", color: "#24211e" } : { background: "var(--surface-2)" }}
      >
        {r.rank}
      </span>
      <span className={`min-w-0 flex-1 truncate text-left text-sm ${r.you ? "font-black" : "font-semibold"}`}>
        {r.name}
        {r.you && <span className="ml-1.5 rounded-full bg-red px-1.5 py-0.5 text-[0.65rem] font-black uppercase text-white">You</span>}
      </span>
      {r.detail && <span className="shrink-0 text-xs text-muted">{r.detail}</span>}
      <span className="tabular w-16 shrink-0 text-right font-black">
        {r.value}
        <span className="text-xs font-semibold text-muted">{unit}</span>
      </span>
    </li>
  );
}

function NameForm({ current, onSaved }: { current: string | null; onSaved: () => void }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(current ?? "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (current && !editing) {
    return (
      <p className="mt-3 text-center text-xs text-muted">
        Playing as <b className="text-ink">{current}</b> ·{" "}
        <button className="underline" onClick={() => setEditing(true)}>
          change
        </button>
      </p>
    );
  }
  const save = async () => {
    setBusy(true);
    setMsg("");
    const r = await client.setUsername(name).catch(() => ({ ok: false, error: "Couldn't reach the server." }));
    setBusy(false);
    if (!r.ok) return setMsg(r.error ?? "Couldn't save that name.");
    setEditing(false);
    onSaved();
  };
  return (
    <form
      className="mt-3 rounded-2xl bg-bg p-3"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <label className="block text-left text-xs font-bold text-muted" htmlFor="lb-name">
        {current ? "Change your leaderboard name" : "Add your name to the leaderboard (optional)"}
      </label>
      <div className="mt-1 flex gap-2">
        <input id="lb-name" className="field flex-1" value={name} maxLength={16} placeholder="e.g. DartQueen" onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
        <button className="btn btn-primary shrink-0 px-4" disabled={busy || name.trim().length < 3}>
          Save
        </button>
      </div>
      <p className="mt-1 text-left text-xs text-muted">{msg || "3 to 16 letters, numbers or underscores. No sign-up needed."}</p>
    </form>
  );
}

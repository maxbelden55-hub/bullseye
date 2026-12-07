"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminSource } from "@/lib/admin";
import { adminView, emptyAdmin, type AdminData, type AdminSnapshot, type AdminView } from "@/lib/adminData";
import { CATEGORY_LIST } from "@/lib/catalog";
import { ROUNDS } from "@/lib/config";
import { dayIndex, dayKey, formatChallengeDate, keyForIndex, padNumber } from "@/lib/daily";
import { formatNumber } from "@/lib/scoring";
import { copyText } from "@/lib/share";
import { WEEKDAY_THEMES, type ThemeWeek } from "@/lib/themes";
import type { Category, Question } from "@/lib/types";
import { QuestionEditor } from "./QuestionEditor";

type Tab = "questions" | "schedule" | "themes" | "data";
const ALL_CATS: Category[] = CATEGORY_LIST;

export default function Admin({ onExit }: { onExit: () => void }) {
  const [signedIn, setSignedIn] = useState(() => adminSource.isSignedIn());
  if (!signedIn) return <SignIn onExit={onExit} onDone={() => setSignedIn(true)} />;
  return (
    <Editor
      onExit={onExit}
      onSignOut={() => {
        adminSource.signOut();
        setSignedIn(false);
      }}
    />
  );
}

function SignIn({ onExit, onDone }: { onExit: () => void; onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="mx-auto grid min-h-dvh w-full max-w-[400px] place-items-center px-4">
      <form
        className="card w-full p-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setMsg("");
          try {
            await adminSource.signIn(password);
            onDone();
          } catch (err) {
            setMsg(err instanceof Error ? err.message : "Couldn't sign in.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <h1 className="text-2xl font-black tracking-tight">Bullseye editor</h1>
        <p className="mb-3 text-sm text-muted">Enter the editor password (the ADMIN_PASSWORD you set in Vercel).</p>
        <input type="password" className="field" autoFocus autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-label="Password" />
        {msg && (
          <p className="mt-2 text-sm font-semibold text-red" role="alert">
            {msg}
          </p>
        )}
        <div className="mt-3 flex gap-2">
          <button type="button" className="btn btn-ghost flex-1" onClick={onExit}>
            Back to game
          </button>
          <button className="btn btn-primary flex-1" disabled={busy || !password}>
            Sign in
          </button>
        </div>
      </form>
    </div>
  );
}

function Editor({ onExit, onSignOut }: { onExit: () => void; onSignOut: () => void }) {
  const [tab, setTab] = useState<Tab>("questions");
  const [snap, setSnap] = useState<AdminSnapshot | null>(null);
  const [status, setStatus] = useState<{ kind: "idle" | "saving" | "saved" | "error"; msg?: string }>({ kind: "idle" });
  const reload = useCallback(() => {
    adminSource
      .load()
      .then(setSnap)
      .catch((e: unknown) => {
        const msg = e instanceof Error ? e.message : "Couldn't load the editor.";
        if (!adminSource.isSignedIn()) onSignOut();
        else setStatus({ kind: "error", msg });
      });
  }, [onSignOut]);
  useEffect(reload, [reload]);
  const view = useMemo(() => (snap ? adminView(snap) : null), [snap]);

  const update = (fn: (a: AdminData) => AdminData) => {
    if (!snap) return;
    const prev = snap;
    const data = fn(structuredClone(snap.data));
    setSnap({ ...snap, data });
    setStatus({ kind: "saving" });
    adminSource
      .save(data)
      .then(() => setStatus({ kind: "saved" }))
      .catch((e: unknown) => {
        setSnap(prev);
        setStatus({ kind: "error", msg: e instanceof Error ? e.message : "Couldn't save." });
        if (!adminSource.isSignedIn()) onSignOut();
      });
  };

  if (!snap || !view) {
    return (
      <div className="mx-auto grid min-h-dvh max-w-[460px] place-items-center px-4 text-center">
        <div>
          <p className="font-semibold">{status.kind === "error" ? status.msg : "Loading the editor…"}</p>
          <button className="btn btn-ghost mt-3" onClick={onExit}>
            Back to game
          </button>
        </div>
      </div>
    );
  }
  const data = snap.data;
  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 pb-16">
      <header className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Bullseye editor</h1>
          <p className="text-sm text-muted">
            Create, verify and schedule questions.{" "}
            {adminSource.kind === "server" ? "Changes save to the database and reach players within a minute." : "This preview saves changes in this browser only."}
          </p>
          <p className="text-xs font-bold" aria-live="polite" style={{ color: status.kind === "error" ? "var(--red)" : "var(--muted)" }}>
            {status.kind === "saving" ? "Saving…" : status.kind === "saved" ? "All changes saved." : status.kind === "error" ? status.msg : ""}
          </p>
        </div>
        <div className="flex gap-2">
          {adminSource.kind === "server" && (
            <button className="btn btn-ghost" onClick={onSignOut}>
              Sign out
            </button>
          )}
          <button className="btn btn-secondary" onClick={onExit}>
            Back to game
          </button>
        </div>
      </header>
      <nav className="mb-4 flex flex-wrap gap-1 rounded-full bg-surface p-1" style={{ boxShadow: "var(--shadow)" }}>
        {(["questions", "schedule", "themes", "data"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
            className="min-h-[40px] flex-1 rounded-full px-4 text-sm font-bold capitalize"
            style={tab === t ? { background: "var(--ink)", color: "var(--bg)" } : undefined}
          >
            {t}
          </button>
        ))}
      </nav>
      {tab === "questions" && <QuestionsTab data={data} update={update} view={view} />}
      {tab === "schedule" && <ScheduleTab data={data} update={update} view={view} />}
      {tab === "themes" && <ThemesTab data={data} update={update} view={view} />}
      {tab === "data" && <DataTab data={data} update={update} view={view} />}
    </div>
  );
}

type TabProps = { data: AdminData; update: (fn: (a: AdminData) => AdminData) => void; view: AdminView };

/* ───────────── Questions ───────────── */
function QuestionsTab({ data, update, view }: TabProps) {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");
  const [status, setStatus] = useState<"all" | "verified" | "unverified" | "approximate" | "retired">("all");
  const [editing, setEditing] = useState<Question | "new" | null>(null);
  const questions = view.all;
  const retired = new Set(data.retired);

  const rows = questions.filter((q) => {
    if (cat !== "all" && q.category !== cat) return false;
    if (status === "verified" && !data.verified[q.id]) return false;
    if (status === "unverified" && data.verified[q.id]) return false;
    if (status === "approximate" && !q.approximate) return false;
    if (status === "retired" ? !retired.has(q.id) : status !== "all" && retired.has(q.id)) return false;
    const s = search.trim().toLowerCase();
    return !s || q.question.toLowerCase().includes(s) || q.id.includes(s) || q.fact.toLowerCase().includes(s);
  });
  const verifiedCount = questions.filter((q) => data.verified[q.id]).length;

  const save = (q: Question, verified: boolean, note: string) => {
    update((a) => {
      if (view.isBuiltIn(q.id)) a.edits[q.id] = q;
      else {
        const i = a.added.findIndex((x) => x.id === q.id);
        if (i >= 0) a.added[i] = q;
        else a.added.push(q);
      }
      if (verified) a.verified[q.id] = { at: new Date().toISOString().slice(0, 10), note: note || undefined };
      else delete a.verified[q.id];
      return a;
    });
    setEditing(null);
  };
  const toggleRetired = (id: string) =>
    update((a) => {
      a.retired = a.retired.includes(id) ? a.retired.filter((x) => x !== id) : [...a.retired, id];
      return a;
    });

  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <label className="min-w-[200px] flex-1">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Search</span>
          <input className="field" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Question, id or fact" />
        </label>
        <label>
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Category</span>
          <select className="field" value={cat} onChange={(e) => setCat(e.target.value as Category | "all")}>
            <option value="all">All categories</option>
            {ALL_CATS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="text-xs font-bold uppercase tracking-wider text-muted">Status</span>
          <select className="field" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
            <option value="all">Active</option>
            <option value="verified">Verified</option>
            <option value="unverified">Not verified</option>
            <option value="approximate">Approximate answers</option>
            <option value="retired">Retired</option>
          </select>
        </label>
        <button className="btn btn-primary" onClick={() => setEditing("new")}>
          New question
        </button>
      </div>
      <p className="text-sm text-muted">
        {rows.length} shown · {questions.length - retired.size} active · {verifiedCount} verified
      </p>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-muted">
            <tr className="border-b border-line">
              <th className="p-3">Question</th>
              <th className="p-3 text-right">Answer</th>
              <th className="p-3">Category</th>
              <th className="p-3">Level</th>
              <th className="p-3">Status</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((q) => (
              <tr key={q.id} className="border-b border-line align-top last:border-0" style={retired.has(q.id) ? { opacity: 0.5 } : undefined}>
                <td className="p-3">
                  <div className="font-semibold leading-snug">{q.question}</div>
                  <div className="text-xs text-muted">{q.id}</div>
                </td>
                <td className="tabular whitespace-nowrap p-3 text-right font-bold">
                  {q.approximate && <span className="mr-1 text-xs font-semibold text-muted">~</span>}
                  {q.prefix}
                  {formatNumber(q.answer)} <span className="font-normal text-muted">{q.unit}</span>
                </td>
                <td className="whitespace-nowrap p-3">{q.category}</td>
                <td className="p-3 capitalize">{q.difficulty}</td>
                <td className="whitespace-nowrap p-3">
                  {data.verified[q.id] ? (
                    <span className="rounded-full bg-blue px-2 py-0.5 text-xs font-bold text-white" title={data.verified[q.id].note}>
                      Verified {data.verified[q.id].at}
                    </span>
                  ) : (
                    <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-bold text-muted">Not verified</span>
                  )}
                </td>
                <td className="whitespace-nowrap p-3 text-right">
                  <button className="font-bold underline" onClick={() => setEditing(q)}>
                    Edit
                  </button>
                  <button className="ml-3 text-muted underline" onClick={() => toggleRetired(q.id)}>
                    {retired.has(q.id) ? "Restore" : "Retire"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <QuestionEditor
          initial={editing === "new" ? null : editing}
          verification={editing === "new" ? undefined : data.verified[editing.id]}
          existingIds={questions.map((q) => q.id)}
          categories={ALL_CATS}
          onCancel={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}

/* ───────────── Schedule ───────────── */
function ScheduleTab({ data, update, view }: TabProps) {
  const today = dayIndex(dayKey());
  const [start, setStart] = useState(Math.max(0, today));
  const [picking, setPicking] = useState<number | null>(null);
  const bank = new Map(view.all.map((q) => [q.id, q]));
  const days = Array.from({ length: 14 }, (_, k) => start + k);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">Days without a pinned set are filled automatically: theme questions first, then a spread of categories, least recently used first.</p>
        <div className="flex gap-2">
          <button className="btn btn-secondary" disabled={start <= 0} onClick={() => setStart(Math.max(0, start - 14))}>
            Earlier
          </button>
          <button className="btn btn-secondary" onClick={() => setStart(start + 14)}>
            Later
          </button>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {days.map((d) => {
          const key = keyForIndex(d);
          const pinned = !!data.schedule[key]?.length;
          const ids = view.dailyIds(d);
          const theme = view.dailyTheme(d);
          return (
            <div key={d} className="card p-4">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <div className="font-black">
                    #{padNumber(d + 1)} · {formatChallengeDate(key)}
                    {d === today && <span className="ml-2 rounded-full bg-red px-2 py-0.5 text-xs text-white">Today</span>}
                  </div>
                  <div className="text-xs font-semibold text-muted">
                    {theme ? theme.name : "Mixed day"} · {pinned ? "Pinned by editor" : d === 0 ? "Launch set" : "Automatic"}
                  </div>
                </div>
                <div className="flex shrink-0 gap-3 text-sm">
                  <button className="font-bold underline" onClick={() => setPicking(d)}>
                    {pinned ? "Edit" : "Pin set"}
                  </button>
                  {pinned && (
                    <button
                      className="text-muted underline"
                      onClick={() =>
                        update((a) => {
                          delete a.schedule[key];
                          return a;
                        })
                      }
                    >
                      Unpin
                    </button>
                  )}
                </div>
              </div>
              <ol className="space-y-1 text-sm">
                {ids.map((id, i) => {
                  const q = bank.get(id);
                  return (
                    <li key={id} className="flex gap-2">
                      <span className="w-4 shrink-0 font-bold text-muted">{i + 1}</span>
                      <span className="min-w-0 flex-1 truncate">{q?.question ?? id}</span>
                      <span className="shrink-0 text-xs text-muted">{q?.category}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </div>
      {picking !== null && (
        <SetPicker
          title={`Pin questions for #${padNumber(picking + 1)} · ${formatChallengeDate(keyForIndex(picking))}`}
          initial={view.dailyIds(picking)}
          all={view.all}
          onCancel={() => setPicking(null)}
          onSave={(ids) => {
            update((a) => {
              a.schedule[keyForIndex(picking)] = ids;
              return a;
            });
            setPicking(null);
          }}
        />
      )}
    </div>
  );
}

function SetPicker({ title, initial, all, onCancel, onSave }: { title: string; initial: string[]; all: Question[]; onCancel: () => void; onSave: (ids: string[]) => void }) {
  const [ids, setIds] = useState(initial);
  const [search, setSearch] = useState("");
  const byId = new Map(all.map((q) => [q.id, q]));
  const s = search.trim().toLowerCase();
  const results = s ? all.filter((q) => !ids.includes(q.id) && (q.question.toLowerCase().includes(s) || q.id.includes(s) || q.category.toLowerCase().includes(s))).slice(0, 30) : [];
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/45 p-4" onClick={onCancel}>
      <div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-5" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <h2 className="mb-1 text-xl font-black">{title}</h2>
        <p className="mb-3 text-sm text-muted">
          Choose exactly {ROUNDS}. Order is the order players see them. {ids.length}/{ROUNDS} chosen.
        </p>
        <ol className="mb-3 space-y-1">
          {ids.map((id, i) => (
            <li key={id} className="flex items-center gap-2 rounded-xl bg-bg px-3 py-2 text-sm">
              <span className="w-4 font-bold text-muted">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">{byId.get(id)?.question ?? id}</span>
              <button className="px-1 font-bold" aria-label="Move up" disabled={i === 0} onClick={() => setIds(swap(ids, i, i - 1))}>
                ↑
              </button>
              <button className="px-1 font-bold" aria-label="Move down" disabled={i === ids.length - 1} onClick={() => setIds(swap(ids, i, i + 1))}>
                ↓
              </button>
              <button className="px-1 text-muted underline" onClick={() => setIds(ids.filter((x) => x !== id))}>
                Remove
              </button>
            </li>
          ))}
        </ol>
        <input className="field" placeholder="Search questions to add" value={search} onChange={(e) => setSearch(e.target.value)} />
        <ul className="mt-2 max-h-60 space-y-1 overflow-y-auto">
          {results.map((q) => (
            <li key={q.id}>
              <button
                className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-surface-2 disabled:opacity-40"
                disabled={ids.length >= ROUNDS}
                onClick={() => setIds([...ids, q.id])}
              >
                <span className="font-semibold">{q.question}</span> <span className="text-xs text-muted">· {q.category}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={ids.length !== ROUNDS} onClick={() => onSave(ids)}>
            Save pinned set
          </button>
        </div>
      </div>
    </div>
  );
}

function swap<T>(arr: T[], i: number, j: number): T[] {
  const a = arr.slice();
  [a[i], a[j]] = [a[j], a[i]];
  return a;
}

/* ───────────── Themes ───────────── */
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function ThemesTab({ data, update }: TabProps) {
  const blank = (): ThemeWeek => {
    const k = dayKey();
    return { id: `w${Date.now()}`, name: "", categories: [], count: 5, start: k, end: k };
  };
  const [draft, setDraft] = useState<ThemeWeek>(blank);
  const valid = draft.name.trim() && draft.categories.length && draft.start <= draft.end;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="card p-4">
        <h2 className="mb-1 text-lg font-black">Weekly themes</h2>
        <p className="mb-3 text-sm text-muted">Every week, 4 of the 7 questions come from the day&apos;s theme.</p>
        <ul className="divide-y divide-line text-sm">
          {WEEKDAY_THEMES.map((t, i) => (
            <li key={i} className="flex justify-between gap-3 py-2">
              <span className="font-semibold">{DAYS[i]}</span>
              <span className="text-right">
                {t ? (
                  <>
                    <b>{t.name}</b> <span className="text-muted">· {t.categories.join(", ")}</span>
                  </>
                ) : (
                  <span className="text-muted">Mixed</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-4">
        <h2 className="mb-1 text-lg font-black">Theme weeks</h2>
        <p className="mb-3 text-sm text-muted">A theme week overrides the weekly themes for its dates, e.g. Sports Week for the Olympics.</p>
        {data.themeWeeks.length === 0 && <p className="mb-3 text-sm text-muted">No theme weeks scheduled.</p>}
        <ul className="mb-4 space-y-2">
          {data.themeWeeks.map((w) => (
            <li key={w.id} className="flex items-start justify-between gap-2 rounded-xl bg-bg p-3 text-sm">
              <div>
                <div className="font-bold">{w.name}</div>
                <div className="text-xs text-muted">
                  {w.start} to {w.end} · {w.count} of {ROUNDS} from {w.categories.join(", ")}
                </div>
              </div>
              <button
                className="text-muted underline"
                onClick={() =>
                  update((a) => {
                    a.themeWeeks = a.themeWeeks.filter((x) => x.id !== w.id);
                    return a;
                  })
                }
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <div className="space-y-2">
          <input className="field" placeholder="Theme name, e.g. Sports Week" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs font-bold text-muted">
              Starts
              <input type="date" className="field" value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} />
            </label>
            <label className="text-xs font-bold text-muted">
              Ends
              <input type="date" className="field" value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} />
            </label>
          </div>
          <label className="block text-xs font-bold text-muted">
            Questions per day from the theme: {draft.count}
            <input type="range" min={1} max={ROUNDS} value={draft.count} onChange={(e) => setDraft({ ...draft, count: Number(e.target.value) })} className="w-full" />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {ALL_CATS.map((c) => {
              const on = draft.categories.includes(c);
              return (
                <button
                  key={c}
                  aria-pressed={on}
                  onClick={() => setDraft({ ...draft, categories: on ? draft.categories.filter((x) => x !== c) : [...draft.categories, c] })}
                  className="min-h-[34px] rounded-full px-3 text-xs font-bold"
                  style={on ? { background: "var(--ink)", color: "var(--bg)" } : { boxShadow: "inset 0 0 0 2px var(--line)" }}
                >
                  {c}
                </button>
              );
            })}
          </div>
          <button
            className="btn btn-primary w-full"
            disabled={!valid}
            onClick={() => {
              update((a) => {
                a.themeWeeks = [...a.themeWeeks, { ...draft, name: draft.name.trim() }];
                return a;
              });
              setDraft(blank());
            }}
          >
            Add theme week
          </button>
        </div>
      </section>
    </div>
  );
}

/* ───────────── Data ───────────── */
function DataTab({ data, update }: TabProps) {
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="card p-4">
        <h2 className="mb-1 text-lg font-black">Export</h2>
        <p className="mb-3 text-sm text-muted">Copies every edit, new question, verification, pinned day and theme week as JSON, ready to commit or load into a database.</p>
        <button
          className="btn btn-primary"
          onClick={async () => {
            const json = JSON.stringify(data, null, 2);
            const ok = await copyText(json);
            setMsg(ok ? "Copied to clipboard." : "Couldn't copy here, so the JSON is in the Import box. Select it and copy.");
            if (!ok) setText(json);
          }}
        >
          Copy editor data
        </button>
      </section>
      <section className="card p-4">
        <h2 className="mb-1 text-lg font-black">Import</h2>
        <p className="mb-3 text-sm text-muted">Paste exported JSON to replace all editor data (questions, verifications, pinned days and theme weeks).</p>
        <textarea className="field min-h-40 font-mono text-xs" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-secondary mt-2" onClick={() => {
            try {
              const v = JSON.parse(text);
              if (typeof v !== "object" || !v) throw new Error();
              update(() => ({ ...emptyAdmin(), ...v }));
              setMsg("Imported.");
            } catch {
              setMsg("That isn't valid editor JSON.");
            }
          }}>
          Import
        </button>
      </section>
      {msg && <p className="text-sm font-semibold md:col-span-2">{msg}</p>}
    </div>
  );
}

import "server-only";
import { QUESTIONS } from "@/data/questions";
import { dayIndex, keyForIndex } from "@/lib/daily";
import { Scheduler } from "@/lib/schedule";
import type { ThemeWeek } from "@/lib/themes";
import type { Question } from "@/lib/types";
import { db, must } from "./db";

export interface QuestionRow {
  id: string;
  data: Question;
  retired: boolean;
  verified_at: string | null;
  verified_note: string | null;
}

interface State {
  at: number;
  bank: Question[]; // active only
  all: Map<string, Question & { retired: boolean; verifiedAt: string | null; verifiedNote: string | null }>;
  pins: Record<string, string[]>;
  pinnedDays: Set<string>;
  themeWeeks: ThemeWeek[];
  scheduler: Scheduler;
}

let state: State | null = null;
const TTL = 30_000;

export function invalidate() {
  state = null;
}

/** Built-in questions merged with editor rows from the database, plus the schedule. Cached briefly. */
export async function gameState(): Promise<State> {
  if (state && Date.now() - state.at < TTL) return state;
  const all = new Map<string, Question & { retired: boolean; verifiedAt: string | null; verifiedNote: string | null }>();
  for (const q of QUESTIONS) all.set(q.id, { ...q, retired: false, verifiedAt: null, verifiedNote: null });
  const pins: Record<string, string[]> = {};
  const pinnedDays = new Set<string>();
  let themeWeeks: ThemeWeek[] = [];
  const s = db();
  if (s) try {
    const [rows, sets, weeks] = await Promise.all([
      s.from("questions").select("id,data,retired,verified_at,verified_note"),
      s.from("daily_sets").select("day,ids,pinned"),
      s.from("theme_weeks").select("data"),
    ]);
    for (const r of must(rows) as QuestionRow[]) all.set(r.id, { ...r.data, id: r.id, retired: r.retired, verifiedAt: r.verified_at, verifiedNote: r.verified_note });
    for (const r of must(sets) as { day: string; ids: string[]; pinned: boolean }[]) {
      pins[r.day] = r.ids;
      if (r.pinned) pinnedDays.add(r.day);
    }
    themeWeeks = (must(weeks) as { data: ThemeWeek }[]).map((w) => w.data);
  } catch (e) {
    // Database unreachable or misconfigured: keep the game running on the built-in questions.
    console.error("Bullseye: database read failed, using built-in questions.", e);
  }
  const bank = [...all.values()].filter((q) => !q.retired).map(({ retired: _r, verifiedAt: _v, verifiedNote: _n, ...q }) => (void _r, void _v, void _n, q));
  state = { at: Date.now(), bank, all, pins, pinnedDays, themeWeeks, scheduler: new Scheduler(bank, pins, themeWeeks) };
  return state;
}

export async function findQuestion(id: string): Promise<Question | null> {
  const st = await gameState();
  const q = st.all.get(id);
  if (!q) return null;
  const { retired: _r, verifiedAt: _v, verifiedNote: _n, ...rest } = q;
  void _r; void _v; void _n;
  return rest;
}

/** The day's question ids. The first time a day is served it's frozen in the database so it never changes. */
export async function dailySet(day: string): Promise<{ ids: string[]; theme: string | null }> {
  const st = await gameState();
  const index = dayIndex(day);
  const theme = st.scheduler.theme(index)?.name ?? null;
  if (st.pins[day]) return { ids: st.pins[day], theme };
  const ids = st.scheduler.dayIds(index);
  const s = db();
  if (s) try {
    await s.from("daily_sets").upsert({ day, ids, pinned: false }, { onConflict: "day", ignoreDuplicates: true });
    const row = must(await s.from("daily_sets").select("ids").eq("day", day).maybeSingle()) as { ids: string[] } | null;
    if (row) {
      st.pins[day] = row.ids;
      return { ids: row.ids, theme };
    }
  } catch (e) {
    console.error("Bullseye: couldn't freeze the daily set.", e);
  }
  return { ids, theme };
}

/** Question ids used by daily challenges around today; practice must not reveal these. */
export async function protectedIds(): Promise<Set<string>> {
  const today = dayIndex(new Date().toISOString().slice(0, 10));
  const out = new Set<string>();
  for (const d of [today - 1, today, today + 1, today + 2]) {
    if (d < 0) continue;
    (await dailySetPreview(d)).forEach((id) => out.add(id));
  }
  return out;
}

async function dailySetPreview(index: number): Promise<string[]> {
  const st = await gameState();
  return st.pins[keyForIndex(index)] ?? st.scheduler.dayIds(index);
}

export { dailySetPreview };

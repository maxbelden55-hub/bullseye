/**
 * Game service. The MVP runs entirely in the browser; every call is async and only
 * hands out answers after a guess is locked in, so it can be swapped for a server
 * implementation (e.g. Supabase edge functions) without touching the UI.
 */
import { getBank, loadAdmin, onAdminChange } from "./adminStore";
import { ROUNDS } from "./config";
import { dayIndex, keyForIndex, weekdayOf } from "./daily";
import { makeRange } from "./range";
import { mulberry32, shuffle } from "./rng";
import { themeFor, type Theme } from "./themes";
import type { Category, Difficulty, PublicQuestion, Question, Reveal } from "./types";

const lookup = (id: string) => getBank().find((x) => x.id === id);

function toPublic(x: Question, hard = false): PublicQuestion {
  const { answer: _a, fact: _f, source: _s, approximate: _ap, ...rest } = x;
  void _f; void _s; void _ap;
  if (hard) return rest;
  const r = makeRange(x.id, _a, x.unit);
  return { ...rest, rangeMin: r.min, rangeMax: r.max };
}

/** Built-in hand-picked sets (index = challenge number - 1). The admin schedule adds more by date. */
const CURATED: Record<number, string[]> = {
  0: ["fd-strawberry-seeds", "an-dog-teeth", "sp-baseball-stitches", "lm-burj-floors", "lm-washington-monument", "tech-mac-price", "an-elephant-pregnancy"],
};

const DIFF_RANK = { easy: 0, medium: 1, hard: 2 } as const;
const MIN_GAP_DAYS = 21; // try not to repeat a question within three weeks

export function dailyTheme(index: number): Theme | null {
  const key = keyForIndex(index);
  return themeFor(key, weekdayOf(key), loadAdmin().themeWeeks);
}

function pinnedFor(index: number): string[] | null {
  const pinned = loadAdmin().schedule[keyForIndex(index)];
  if (pinned?.length) return pinned;
  return CURATED[index] ?? null;
}

let memo: { days: string[][] } = { days: [] };
onAdminChange(() => (memo = { days: [] }));

/**
 * Deterministic daily schedule, built day by day from challenge #1. Pinned days use their set.
 * Other days take the theme's questions first (if it's a theme day), then fill with other
 * categories, always preferring the least recently used questions, one per category where
 * possible and no more than two hard ones.
 */
export function dailyIds(index: number): string[] {
  const i = Math.max(0, index);
  if (memo.days[i]) return memo.days[i];
  const bank = getBank().slice().sort((a, b) => a.id.localeCompare(b.id));
  const lastUsed = new Map<string, number>();
  memo.days.forEach((ids, d) => ids.forEach((id) => lastUsed.set(id, d)));

  for (let d = memo.days.length; d <= i; d++) {
    let ids = pinnedFor(d);
    if (!ids) {
      const rand = mulberry32(0xb011 + d * 7919);
      const order = new Map(bank.map((q) => [q.id, rand()]));
      const recency = (q: Question) => lastUsed.get(q.id) ?? -1e9;
      const ranked = bank.slice().sort((a, b) => recency(a) - recency(b) || order.get(a.id)! - order.get(b.id)!);
      const fresh = (q: Question) => d - recency(q) >= MIN_GAP_DAYS;
      const day: Question[] = [];
      const hardOk = (q: Question) => q.difficulty !== "hard" || day.filter((y) => y.difficulty === "hard").length < 2;
      const newCat = (q: Question) => !day.some((y) => y.category === q.category);
      const take = (pool: Question[], n: number, diverse: boolean) => {
        const tests: ((q: Question) => boolean)[] = diverse
          ? [(q) => fresh(q) && newCat(q) && hardOk(q), (q) => fresh(q) && newCat(q), (q) => newCat(q), () => true]
          : [(q) => fresh(q) && hardOk(q), (q) => fresh(q), () => true];
        for (let k = 0; k < n; k++) {
          const left = pool.filter((q) => !day.includes(q));
          const pick = tests.map((t) => left.find(t)).find(Boolean);
          if (!pick) break;
          day.push(pick);
        }
      };
      const theme = dailyTheme(d);
      if (theme) take(ranked.filter((q) => theme.categories.includes(q.category)), theme.count, false);
      take(ranked.filter((q) => !theme || !theme.categories.includes(q.category)), ROUNDS - day.length, true);
      if (day.length < ROUNDS) take(ranked, ROUNDS - day.length, false);
      ids = day.sort((a, b) => DIFF_RANK[a.difficulty] - DIFF_RANK[b.difficulty]).map((q) => q.id);
    }
    memo.days[d] = ids;
    ids.forEach((id) => lastUsed.set(id, d));
  }
  return memo.days[i];
}

export async function getDailyQuestions(key: string, hard = false): Promise<PublicQuestion[]> {
  return dailyIds(dayIndex(key)).map((id) => lookup(id)).filter(Boolean).map((x) => toPublic(x!, hard));
}

export async function getQuestionsByIds(ids: string[], hard = false): Promise<PublicQuestion[]> {
  return ids.map((id) => lookup(id)).filter(Boolean).map((x) => toPublic(x!, hard));
}

export interface PracticeFilter {
  categories: Category[]; // empty = all
  difficulty: Difficulty | "any";
}

export function practicePoolSize(f: PracticeFilter): number {
  return getBank().filter((x) => matches(x, f)).length;
}

function matches(x: Question, f: PracticeFilter) {
  return (f.categories.length === 0 || f.categories.includes(x.category)) && (f.difficulty === "any" || x.difficulty === f.difficulty);
}

/** Random practice set, avoiding recently seen questions when the pool allows. */
export async function getPracticeQuestions(f: PracticeFilter, recent: string[], hard = false): Promise<PublicQuestion[]> {
  const pool = getBank().filter((x) => matches(x, f));
  const fresh = pool.filter((x) => !recent.includes(x.id));
  const picked = shuffle(fresh).slice(0, ROUNDS);
  if (picked.length < ROUNDS) {
    // Top up with the least-recently seen questions.
    const stale = pool
      .filter((x) => !picked.includes(x))
      .sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
    picked.push(...stale.slice(0, ROUNDS - picked.length));
  }
  return shuffle(picked).map((x) => toPublic(x, hard));
}

/** Lock in a guess and reveal the answer. */
export async function revealAnswer(id: string): Promise<Reveal> {
  const x = lookup(id);
  if (!x) throw new Error(`Unknown question ${id}`);
  return { id, answer: x.answer, fact: x.fact, source: x.source, approximate: x.approximate };
}

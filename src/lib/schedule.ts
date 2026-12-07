/**
 * Deterministic daily schedule shared by the browser-only build and the server.
 * Built day by day from challenge #1. Pinned days use their set. Other days take the theme's
 * questions first (if it's a theme day), then fill with other categories, always preferring the
 * least recently used questions, one per category where possible and no more than two hard ones.
 */
import { ROUNDS } from "./config";
import { keyForIndex, weekdayOf } from "./daily";
import { makeRange } from "./range";
import { mulberry32 } from "./rng";
import { themeFor, type Theme, type ThemeWeek } from "./themes";
import type { PublicQuestion, Question } from "./types";

/** Built-in hand-picked sets (index = challenge number - 1). */
export const CURATED: Record<number, string[]> = {
  0: ["fd-strawberry-seeds", "an-dog-teeth", "sp-baseball-stitches", "lm-burj-floors", "lm-washington-monument", "tech-mac-price", "an-elephant-pregnancy"],
};

const DIFF_RANK = { easy: 0, medium: 1, hard: 2 } as const;
const MIN_GAP_DAYS = 21;

export function toPublic(x: Question, hard = false): PublicQuestion {
  const { answer, fact: _f, source: _s, approximate: _ap, ...rest } = x;
  void _f; void _s; void _ap;
  if (hard) return rest;
  const r = makeRange(x.id, answer, x.unit);
  return { ...rest, rangeMin: r.min, rangeMax: r.max };
}

export class Scheduler {
  private days: string[][] = [];
  private bank: Question[];
  private ids: Set<string>;

  constructor(
    bank: Question[],
    /** Editor-pinned or frozen sets by date key. */
    private pins: Record<string, string[]>,
    private themeWeeks: ThemeWeek[],
  ) {
    this.bank = bank.slice().sort((a, b) => a.id.localeCompare(b.id));
    this.ids = new Set(bank.map((q) => q.id));
  }

  theme(index: number): Theme | null {
    const key = keyForIndex(index);
    return themeFor(key, weekdayOf(key), this.themeWeeks);
  }

  private pinned(index: number): string[] | null {
    const p = this.pins[keyForIndex(index)];
    if (p?.length) return p;
    const c = CURATED[index];
    return c && c.every((id) => this.ids.has(id)) ? c : null;
  }

  dayIds(index: number): string[] {
    const i = Math.max(0, index);
    if (this.days[i]) return this.days[i];
    const lastUsed = new Map<string, number>();
    this.days.forEach((ids, d) => ids.forEach((id) => lastUsed.set(id, d)));
    const bank = this.bank;

    for (let d = this.days.length; d <= i; d++) {
      let ids = this.pinned(d);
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
        const theme = this.theme(d);
        if (theme) take(ranked.filter((q) => theme.categories.includes(q.category)), theme.count, false);
        take(ranked.filter((q) => !theme || !theme.categories.includes(q.category)), ROUNDS - day.length, true);
        if (day.length < ROUNDS) take(ranked, ROUNDS - day.length, false);
        ids = day.sort((a, b) => DIFF_RANK[a.difficulty] - DIFF_RANK[b.difficulty]).map((q) => q.id);
      }
      this.days[d] = ids;
      ids.forEach((id) => lastUsed.set(id, d));
    }
    return this.days[i];
  }
}

/** Practice-set picking, shared by the browser-only build and the server. */
import type { PracticeFilter } from "./api-types";
import { ROUNDS } from "./config";
import { shuffle } from "./rng";
import type { Question } from "./types";

export function matchesFilter(x: Pick<Question, "category" | "difficulty">, f: PracticeFilter) {
  return (f.categories.length === 0 || f.categories.includes(x.category)) && (f.difficulty === "any" || x.difficulty === f.difficulty);
}

/** Random practice set, avoiding recently seen questions when the pool allows. */
export function pickPractice(pool: Question[], recent: string[]): Question[] {
  const fresh = pool.filter((x) => !recent.includes(x.id));
  const picked = shuffle(fresh).slice(0, ROUNDS);
  if (picked.length < ROUNDS) {
    const stale = pool.filter((x) => !picked.includes(x)).sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
    picked.push(...stale.slice(0, ROUNDS - picked.length));
  }
  return shuffle(picked);
}

/**
 * Browser-only game service, used by the single-file preview build (no server).
 * The deployed site uses the server API instead (see lib/client).
 */
import { getBank, loadAdmin, onAdminChange } from "./adminStore";
import { dayIndex } from "./daily";
import { matchesFilter, pickPractice } from "./practice";
import { Scheduler, toPublic } from "./schedule";
import type { Theme } from "./themes";
import type { PracticeFilter } from "./api-types";
import type { PublicQuestion, Reveal } from "./types";

const lookup = (id: string) => getBank().find((x) => x.id === id);

let scheduler: Scheduler | null = null;
onAdminChange(() => (scheduler = null));
function sched() {
  const a = loadAdmin();
  return (scheduler ??= new Scheduler(getBank(), a.schedule, a.themeWeeks));
}

export const dailyIds = (index: number) => sched().dayIds(index);
export const dailyTheme = (index: number): Theme | null => sched().theme(index);

export async function getDailyQuestions(key: string, hard = false): Promise<PublicQuestion[]> {
  return dailyIds(dayIndex(key)).map((id) => lookup(id)).filter(Boolean).map((x) => toPublic(x!, hard));
}

export async function getQuestionsByIds(ids: string[], hard = false): Promise<PublicQuestion[]> {
  return ids.map((id) => lookup(id)).filter(Boolean).map((x) => toPublic(x!, hard));
}

export type { PracticeFilter };

export { matchesFilter, pickPractice };

export function practicePoolSize(f: PracticeFilter): number {
  return getBank().filter((x) => matchesFilter(x, f)).length;
}

export async function getPracticeQuestions(f: PracticeFilter, recent: string[], hard = false): Promise<PublicQuestion[]> {
  return pickPractice(getBank().filter((x) => matchesFilter(x, f)), recent).map((x) => toPublic(x, hard));
}

export async function revealAnswer(id: string): Promise<Reveal> {
  const x = lookup(id);
  if (!x) throw new Error(`Unknown question ${id}`);
  return { id, answer: x.answer, fact: x.fact, source: x.source, approximate: x.approximate };
}

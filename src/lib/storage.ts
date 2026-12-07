import { previousDayKey } from "./daily";
import type { Mode, RoundResult } from "./types";

const P = "bullseye:v1:";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(P + key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}
function readArr<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(P + key);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(P + key, JSON.stringify(value));
  } catch {
    /* storage unavailable: play continues without persistence */
  }
}
function remove(key: string) {
  try {
    localStorage.removeItem(P + key);
  } catch {}
}

/* ── In-progress game ── */
export interface GameState {
  mode: Mode;
  key: string; // dayKey for daily, random id for practice
  number?: number;
  ids: string[];
  results: RoundResult[];
  /** Index of the question on screen. results.length > index means its reveal is showing. */
  index: number;
  done: boolean;
  /** Hard mode: no answer ranges. Fixed when the game starts. */
  hard?: boolean;
  /** When the current question was first shown, so a refresh doesn't reset the clock. */
  timer?: { index: number; startedAt: number };
}

export const loadDaily = (day: string) => {
  const g = read<GameState | null>(`daily:${day}`, null);
  return g && Array.isArray(g.results) ? g : null;
};
export const saveDaily = (g: GameState) => write(`daily:${g.key}`, g);
export const loadPracticeGame = () => {
  const g = read<GameState | null>("practice:current", null);
  return g && Array.isArray(g.results) ? g : null;
};
export const savePracticeGame = (g: GameState) => write("practice:current", g);
export const clearPracticeGame = () => remove("practice:current");

/* ── Stats ── */
export interface DailyStats {
  played: number;
  totalScore: number;
  best: number;
  currentStreak: number;
  maxStreak: number;
  lastCompletedDay: string | null;
  bullseyes: number;
  history: { day: string; number: number; score: number }[];
}
export interface PracticeStats {
  played: number;
  totalScore: number;
  best: number;
  bullseyes: number;
}

const emptyDaily: DailyStats = { played: 0, totalScore: 0, best: 0, currentStreak: 0, maxStreak: 0, lastCompletedDay: null, bullseyes: 0, history: [] };
const emptyPractice: PracticeStats = { played: 0, totalScore: 0, best: 0, bullseyes: 0 };

export function loadDailyStats(today: string): DailyStats {
  const s = read("stats:daily", emptyDaily);
  // A streak only survives if the last completed day is today or yesterday.
  if (s.lastCompletedDay !== today && s.lastCompletedDay !== previousDayKey(today)) s.currentStreak = 0;
  return s;
}
export const loadPracticeStats = () => read("stats:practice", emptyPractice);

export function recordDaily(day: string, number: number, results: RoundResult[]): DailyStats {
  const s = read("stats:daily", emptyDaily);
  if (s.history.some((h) => h.day === day)) return loadDailyStats(day); // one official attempt per day
  const score = results.reduce((a, r) => a + r.points, 0);
  s.played += 1;
  s.totalScore += score;
  s.best = Math.max(s.best, score);
  s.bullseyes += results.filter((r) => r.exact).length;
  s.currentStreak = s.lastCompletedDay === previousDayKey(day) ? s.currentStreak + 1 : 1;
  s.maxStreak = Math.max(s.maxStreak, s.currentStreak);
  s.lastCompletedDay = day;
  s.history = [...s.history, { day, number, score }].slice(-365);
  write("stats:daily", s);
  return s;
}

/** The day's question set was changed by the editor: drop the old game and its stats entry so the new set can be played. */
export function forgetDaily(day: string) {
  remove(`daily:${day}`);
  const s = read("stats:daily", emptyDaily);
  const h = s.history.find((x) => x.day === day);
  if (!h) return;
  s.history = s.history.filter((x) => x.day !== day);
  s.played = Math.max(0, s.played - 1);
  s.totalScore = Math.max(0, s.totalScore - h.score);
  s.best = s.history.reduce((m, x) => Math.max(m, x.score), 0);
  if (s.lastCompletedDay === day) {
    s.lastCompletedDay = s.history.at(-1)?.day ?? null;
    s.currentStreak = Math.max(0, s.currentStreak - 1);
  }
  write("stats:daily", s);
}

export function recordPractice(results: RoundResult[]): PracticeStats {
  const s = loadPracticeStats();
  const score = results.reduce((a, r) => a + r.points, 0);
  s.played += 1;
  s.totalScore += score;
  s.best = Math.max(s.best, score);
  s.bullseyes += results.filter((r) => r.exact).length;
  write("stats:practice", s);
  return s;
}

/* ── Recently seen practice questions ── */
export const loadRecent = () => readArr<string>("practice:recent");
export function pushRecent(ids: string[]) {
  const r = [...ids, ...loadRecent().filter((x) => !ids.includes(x))].slice(0, 42);
  write("practice:recent", r);
}

/* ── Settings ── */
export interface Settings {
  sound: boolean;
  theme: "system" | "light" | "dark";
  seenHowTo: boolean;
  hardMode: boolean;
}
export const loadSettings = () => read<Settings>("settings", { sound: true, theme: "system", seenHowTo: false, hardMode: false });
export const saveSettings = (s: Settings) => write("settings", s);

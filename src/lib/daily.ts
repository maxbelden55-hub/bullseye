import { EPOCH } from "./config";

const DAY_MS = 86_400_000;

/** Local calendar date as YYYY-MM-DD. The daily challenge resets at local midnight. */
export function dayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function keyToUTC(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function dayIndex(key = dayKey()): number {
  return Math.round((keyToUTC(key) - Date.UTC(EPOCH.y, EPOCH.m - 1, EPOCH.d)) / DAY_MS);
}

export function challengeNumber(key = dayKey()): number {
  return dayIndex(key) + 1;
}

export function previousDayKey(key: string): string {
  const t = keyToUTC(key) - DAY_MS;
  const d = new Date(t);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

export function msUntilNextChallenge(now = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return next.getTime() - now.getTime();
}

export function formatChallengeDate(key = dayKey()): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function padNumber(n: number): string {
  return String(n).padStart(3, "0");
}

/** Local date key for a challenge index (0 = challenge #1). */
export function keyForIndex(index: number): string {
  const d = new Date(Date.UTC(EPOCH.y, EPOCH.m - 1, EPOCH.d) + index * DAY_MS);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

/** 0 = Sunday … 6 = Saturday for a date key. */
export function weekdayOf(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

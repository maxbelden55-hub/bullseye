import "server-only";
import type { LeaderRow, Leaderboard } from "@/lib/client/types";
import { db, must } from "./db";

export const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = xs.slice().sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export const displayName = (id: string, username: string | null | undefined) => username || `Player ${id.slice(0, 4).toUpperCase()}`;

/** How other players guessed a daily question (median of everyone but you). */
export async function crowdFor(day: string, questionId: string, playerId: string) {
  const s = db();
  if (!s) return undefined;
  const rows = must(
    await s.from("round_guesses").select("guess").eq("day", day).eq("question_id", questionId).neq("player_id", playerId).not("guess", "is", null).limit(5000),
  ) as { guess: number | string }[];
  if (!rows.length) return undefined;
  return { median: median(rows.map((r) => Number(r.guess))), count: rows.length };
}

const addDays = (day: string, n: number) => new Date(Date.parse(day + "T00:00:00Z") + n * 86_400_000).toISOString().slice(0, 10);

interface Play {
  day: string;
  player_id: string;
  score: number;
}

const cache = new Map<string, { at: number; plays: Play[]; names: Map<string, string | null> }>();

async function allPlays(day: string) {
  const hit = cache.get(day);
  if (hit && Date.now() - hit.at < 15_000) return hit;
  const s = db()!;
  const plays: Play[] = [];
  for (let from = 0; ; from += 1000) {
    const page = must(await s.from("plays").select("day,player_id,score").lte("day", day).order("day").range(from, from + 999)) as Play[];
    plays.push(...page);
    if (page.length < 1000 || plays.length >= 100_000) break;
  }
  const names = new Map<string, string | null>();
  const ids = [...new Set(plays.map((p) => p.player_id))];
  for (let i = 0; i < ids.length; i += 200) {
    const rows = must(await s.from("players").select("id,username").in("id", ids.slice(i, i + 200))) as { id: string; username: string | null }[];
    rows.forEach((r) => names.set(r.id, r.username));
  }
  const v = { at: Date.now(), plays, names };
  cache.set(day, v);
  if (cache.size > 5) cache.delete(cache.keys().next().value!);
  return v;
}

export function forgetLeaderboard() {
  cache.clear();
}

function ranked(entries: { id: string; value: number; detail?: string }[], names: Map<string, string | null>, me: string, top = 10): LeaderRow[] {
  const sorted = entries.sort((a, b) => b.value - a.value);
  const rows: LeaderRow[] = [];
  let rank = 0;
  sorted.forEach((e, i) => {
    if (i === 0 || e.value < sorted[i - 1].value) rank = i + 1;
    if (i < top || e.id === me) rows.push({ rank, name: displayName(e.id, names.get(e.id)), value: e.value, detail: e.detail, you: e.id === me || undefined });
  });
  return rows;
}

export async function leaderboard(day: string, me: string): Promise<Leaderboard> {
  const { plays, names } = await allPlays(day);
  const today = plays.filter((p) => p.day === day);
  const weekStart = addDays(day, -6);

  const week = new Map<string, { total: number; games: number }>();
  const all = new Map<string, { total: number; games: number }>();
  const days = new Map<string, Set<string>>();
  for (const p of plays) {
    const a = all.get(p.player_id) ?? { total: 0, games: 0 };
    a.total += p.score;
    a.games++;
    all.set(p.player_id, a);
    if (p.day >= weekStart) {
      const w = week.get(p.player_id) ?? { total: 0, games: 0 };
      w.total += p.score;
      w.games++;
      week.set(p.player_id, w);
    }
    (days.get(p.player_id) ?? days.set(p.player_id, new Set()).get(p.player_id)!).add(p.day);
  }
  const streaks: { id: string; value: number; detail?: string }[] = [];
  for (const [id, set] of days) {
    let d = set.has(day) ? day : addDays(day, -1);
    let n = 0;
    while (set.has(d)) {
      n++;
      d = addDays(d, -1);
    }
    if (n > 0) streaks.push({ id, value: n, detail: n === 1 ? "day" : "days" });
  }
  const games = (n: number) => `${n} game${n === 1 ? "" : "s"}`;
  const todayRows = ranked(today.map((p) => ({ id: p.player_id, value: p.score })), names, me);
  const mine = today.find((p) => p.player_id === me);
  const percentile = mine && today.length > 1 ? Math.round((today.filter((p) => p.score < mine.score).length / (today.length - 1)) * 100) : null;
  return {
    day,
    players: today.length,
    today: todayRows,
    week: ranked([...week].map(([id, v]) => ({ id, value: v.total, detail: games(v.games) })), names, me),
    allTime: ranked([...all].map(([id, v]) => ({ id, value: v.total, detail: games(v.games) })), names, me),
    streaks: ranked(streaks, names, me),
    username: names.get(me) ?? null,
    you: mine ? { today: todayRows.find((r) => r.you), percentile } : undefined,
  };
}

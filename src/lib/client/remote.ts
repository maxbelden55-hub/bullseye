/** Client for the deployed site: everything goes through the server API, so answers stay on the server. */
import { getPlayerId } from "@/lib/player";
import type { GameClient } from "./types";

async function call<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error ?? `Request failed (${res.status})`);
  return data as T;
}

const qs = (o: Record<string, string | number | boolean | undefined>) =>
  "?" + new URLSearchParams(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)])).toString();

export const client: GameClient = {
  getDaily: (day, hard) => call(`/api/daily${qs({ day, hard: hard ? 1 : undefined })}`),
  getQuestions: (ids, hard) => call(`/api/questions${qs({ ids: ids.join(","), hard: hard ? 1 : undefined })}`),
  guess: (a) => call("/api/guess", { ...a, playerId: getPlayerId() }),
  finishDaily: (day, hard) => call("/api/finish", { day, hard, playerId: getPlayerId() }),
  getPractice: (f, recent, hard) =>
    call(`/api/practice${qs({ cats: f.categories.join(","), diff: f.difficulty, recent: recent.slice(0, 42).join(","), hard: hard ? 1 : undefined })}`),
  practiceCounts: () => call("/api/practice/counts"),
  leaderboard: (day) => call(`/api/leaderboard${qs({ day, player: getPlayerId() })}`),
  setUsername: (name) => call("/api/username", { name, playerId: getPlayerId() }),
};

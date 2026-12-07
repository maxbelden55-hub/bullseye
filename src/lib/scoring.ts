import type { Reveal, RoundResult, Zone } from "./types";

export function percentError(guess: number, answer: number): number {
  return (Math.abs(guess - answer) / answer) * 100;
}

export function pointsFor(guess: number, answer: number): number {
  return Math.max(0, Math.round(100 - percentError(guess, answer)));
}

export function zoneFor(points: number): Zone {
  if (points >= 90) return "yellow";
  if (points >= 75) return "red";
  if (points >= 50) return "blue";
  if (points >= 25) return "black";
  if (points >= 1) return "white";
  return "miss";
}

export function scoreRound(guess: number, reveal: Reveal): RoundResult {
  const answer = reveal.answer;
  const error = percentError(guess, answer);
  const points = pointsFor(guess, answer);
  return { id: reveal.id, guess, answer, error, points, exact: guess === answer, zone: zoneFor(points), reveal };
}

export function scoreNoGuess(reveal: Reveal): RoundResult {
  return { id: reveal.id, guess: 0, answer: reveal.answer, error: 100, points: 0, exact: false, zone: "miss", reveal, noGuess: true, timedOut: true };
}

export function reactionFor(r: Pick<RoundResult, "points" | "exact"> & { noGuess?: boolean }): string {
  if (r.noGuess) return "Time's up!";
  if (r.exact) return "BULLSEYE!";
  if (r.points >= 90) return "Incredible shot!";
  if (r.points >= 75) return "Nice aim!";
  if (r.points >= 50) return "Not bad!";
  if (r.points >= 25) return "A little wide!";
  return "Off target!";
}

/** Ring radii on a board of radius 100: dart distance = percentage error. */
export const ZONE_BANDS: Record<Exclude<Zone, "miss">, [number, number]> = {
  yellow: [0, 10],
  red: [10, 25],
  blue: [25, 50],
  black: [50, 75],
  white: [75, 100],
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Where a dart lands, in board units (board radius = 100). Stable for a given guess. */
export function dartPosition(r: Pick<RoundResult, "id" | "guess" | "exact" | "zone" | "error">): { x: number; y: number } {
  let radius: number;
  if (r.exact) radius = 0;
  else if (r.zone === "miss") radius = Math.min(124, 106 + 18 * (1 - 100 / Math.max(r.error, 100)));
  else {
    const [inner, outer] = ZONE_BANDS[r.zone];
    radius = Math.min(Math.max(r.error, inner + 1), outer - 1);
    radius = Math.max(radius, 1.6); // a non-exact throw never sits dead centre
  }
  const angle = ((hash(`${r.id}:${r.guess}`) % 3600) / 3600) * Math.PI * 2;
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
}

export const ZONE_EMOJI: Record<Zone, string> = {
  yellow: "🟡",
  red: "🔴",
  blue: "🔵",
  black: "⚫",
  white: "⚪",
  miss: "❌",
};

export function formatNumber(n: number): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export function formatError(e: number): string {
  if (e === 0) return "0%";
  if (e < 10) return `${e.toFixed(1)}%`;
  if (e >= 10000) return ">9,999%";
  return `${Math.round(e)}%`;
}

/** Where the other players' typical (median) guess lands on the board. */
export function crowdPosition(r: Pick<RoundResult, "id" | "answer"> & { crowd?: { median: number } }): { x: number; y: number } | null {
  if (!r.crowd) return null;
  const guess = r.crowd.median;
  const points = pointsFor(guess, r.answer);
  return dartPosition({ id: `${r.id}:crowd`, guess, exact: guess === r.answer, zone: zoneFor(points), error: percentError(guess, r.answer) });
}

import { MAX_SCORE, SITE_URL } from "./config";
import { padNumber } from "./daily";
import { ZONE_EMOJI } from "./scoring";
import type { RoundResult } from "./types";

export function siteUrl(): string {
  if (SITE_URL) return SITE_URL;
  if (typeof window === "undefined") return "";
  return window.location.origin + window.location.pathname;
}

export function dartsLine(results: RoundResult[]): string {
  return results.map((r) => (r.exact ? "🎯" : ZONE_EMOJI[r.zone])).join(" ");
}

export function shareText(opts: { number?: number; results: RoundResult[]; practice?: boolean; hard?: boolean; theme?: string }): string {
  const score = opts.results.reduce((a, r) => a + r.points, 0);
  const base = opts.practice ? "🎯 BULLSEYE practice" : `🎯 BULLSEYE #${padNumber(opts.number ?? 0)}`;
  const title = [base, opts.theme, opts.hard ? "Hard mode" : ""].filter(Boolean).join(" · ");
  const url = siteUrl();
  const link = url && !opts.practice ? `${url}?c=${opts.number}&s=${score}` : url;
  const lines = [title, "", dartsLine(opts.results), "", `${score}/${opts.results.length * 100}`, "", "Think you can beat me?"];
  if (link) lines.push(link);
  return lines.join("\n");
}

/** Copy text from a click handler. Falls back to a hidden textarea. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/** Reads a friend's challenge from ?c=<number>&s=<score>. */
export function readChallenge(): { number: number; score: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const p = new URLSearchParams(window.location.search);
    const number = Number(p.get("c"));
    const score = Number(p.get("s"));
    if (!Number.isFinite(number) || !Number.isFinite(score) || number < 1 || score < 0 || score > MAX_SCORE) return null;
    return { number: Math.floor(number), score: Math.floor(score) };
  } catch {
    return null;
  }
}

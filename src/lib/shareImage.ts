/**
 * Draws a shareable PNG of the final board: all darts numbered by round, score, rank and colour row.
 * Uses fixed light colours so the image looks the same in every theme.
 */
import { MAX_SCORE, rankFor } from "./config";
import { padNumber } from "./daily";
import { dartPosition } from "./scoring";
import type { RoundResult, Zone } from "./types";

const C = {
  bg: "#f5efe3",
  ink: "#24211e",
  muted: "#6f685e",
  red: "#c2463c",
  blue: "#2e5c8a",
  gold: "#e3a823",
  black: "#2a2825",
  white: "#fbf7ee",
  rim: "#24211e",
  surface: "#fffaf1",
};
const ZONE_FILL: Record<Zone, string> = { yellow: C.gold, red: C.red, blue: C.blue, black: C.black, white: C.white, miss: "transparent" };
const FONT = '"Rubik", ui-rounded, system-ui, sans-serif';

export interface ShareCardOpts {
  results: RoundResult[];
  number?: number;
  practice?: boolean;
  hard?: boolean;
  theme?: string;
  url?: string;
}

function drawBoard(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number) {
  const s = R / 100;
  ctx.fillStyle = "rgba(0,0,0,0.13)";
  ctx.beginPath(); ctx.arc(cx, cy + 6 * s, 108 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.rim;
  ctx.beginPath(); ctx.arc(cx, cy, 108 * s, 0, Math.PI * 2); ctx.fill();
  for (const [r, fill] of [[100, C.white], [75, C.black], [50, C.blue], [25, C.red], [10, C.gold]] as const) {
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.arc(cx, cy, r * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(36,33,30,0.35)"; ctx.lineWidth = 0.8 * s; ctx.stroke();
  }
  ctx.fillStyle = C.rim;
  ctx.beginPath(); ctx.arc(cx, cy, 2.2 * s, 0, Math.PI * 2); ctx.fill();
}

export async function drawShareCard(opts: ShareCardOpts): Promise<HTMLCanvasElement> {
  try {
    await Promise.all([document.fonts.load(`900 80px Rubik`), document.fonts.load(`700 40px Rubik`)]);
  } catch {
    /* fall back to system fonts */
  }
  const W = 1080, H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";

  // Header
  drawBoard(ctx, W / 2 - 215, 112, 34);
  ctx.fillStyle = C.ink; ctx.font = `900 78px ${FONT}`; ctx.textAlign = "left";
  ctx.fillText("Bullseye", W / 2 - 165, 140);
  ctx.textAlign = "center";
  const label = opts.practice ? "Practice round" : `Daily challenge #${padNumber(opts.number ?? 0)}`;
  ctx.fillStyle = C.muted; ctx.font = `700 36px ${FONT}`;
  ctx.fillText([label, opts.theme, opts.hard ? "Hard mode" : ""].filter(Boolean).join(" · "), W / 2, 210);

  // Board with numbered darts
  const cx = W / 2, cy = 570, R = 300;
  drawBoard(ctx, cx, cy, R);
  const s = R / 100;
  opts.results.forEach((r, i) => {
    const p = dartPosition(r);
    const x = cx + p.x * s, y = cy + p.y * s;
    ctx.fillStyle = C.surface; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.font = `900 28px ${FONT}`; ctx.textBaseline = "middle";
    ctx.fillText(String(i + 1), x, y + 1);
    ctx.textBaseline = "alphabetic";
  });

  // Score
  const score = opts.results.reduce((a, r) => a + r.points, 0);
  const max = opts.results.length * 100;
  ctx.font = `900 150px ${FONT}`; ctx.fillStyle = C.ink;
  const scoreText = String(score);
  const sw = ctx.measureText(scoreText).width;
  ctx.font = `700 56px ${FONT}`;
  const mw = ctx.measureText(`/${max}`).width;
  const left = W / 2 - (sw + mw) / 2;
  ctx.textAlign = "left";
  ctx.font = `900 150px ${FONT}`; ctx.fillText(scoreText, left, 1080);
  ctx.font = `700 56px ${FONT}`; ctx.fillStyle = C.muted; ctx.fillText(`/${max}`, left + sw + 6, 1080);
  ctx.textAlign = "center";
  const rank = rankFor(Math.round((score / Math.max(1, max)) * MAX_SCORE));
  ctx.fillStyle = C.red; ctx.font = `900 50px ${FONT}`; ctx.fillText(rank.name, W / 2, 1145);

  // Colour row
  const n = opts.results.length, gap = 78, dotR = 26;
  const startX = W / 2 - ((n - 1) * gap) / 2;
  opts.results.forEach((r, i) => {
    const x = startX + i * gap, y = 1210;
    ctx.beginPath(); ctx.arc(x, y, dotR, 0, Math.PI * 2);
    if (r.zone === "miss") {
      ctx.strokeStyle = C.muted; ctx.lineWidth = 4; ctx.stroke();
    } else {
      ctx.fillStyle = ZONE_FILL[r.zone]; ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 3; ctx.stroke();
    }
    if (r.exact) {
      ctx.beginPath(); ctx.arc(x, y, dotR + 8, 0, Math.PI * 2);
      ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.stroke();
    }
  });

  // Footer
  ctx.fillStyle = C.ink; ctx.font = `700 34px ${FONT}`;
  let host = "";
  try { host = opts.url ? new URL(opts.url).host : ""; } catch { host = ""; }
  ctx.fillText(host ? `Think you can beat me? ${host}` : "Think you can beat me?", W / 2, 1300);
  return canvas;
}

export function canvasToBlob(c: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((res) => c.toBlob((b) => res(b), "image/png"));
}

export const ROUNDS = 7;
/** Time allowed per question. When it runs out, whatever is typed gets thrown. */
export const SECONDS_PER_QUESTION = 30;
export const MAX_POINTS_PER_ROUND = 100;
export const MAX_SCORE = ROUNDS * MAX_POINTS_PER_ROUND;

/** Challenge #1 is this local calendar date. */
export const EPOCH = { y: 2026, m: 12, d: 7 };

/** Public URL used in share text. Falls back to the current page. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bullseye-wheat-pi.vercel.app/";

/** Rankings, scaled from the 500-point spec (90/70/50/30%). */
export const RANKS: { min: number; name: string; blurb: string }[] = [
  { min: Math.round(MAX_SCORE * 0.9), name: "Sharpshooter", blurb: "Dead-eye accuracy." },
  { min: Math.round(MAX_SCORE * 0.7), name: "Expert", blurb: "Consistently on target." },
  { min: Math.round(MAX_SCORE * 0.5), name: "Marksman", blurb: "Solid aim, a few strays." },
  { min: Math.round(MAX_SCORE * 0.3), name: "Amateur", blurb: "Some good throws in there." },
  { min: 0, name: "Wild Shooter", blurb: "The board survived. Mostly." },
];

export function rankFor(score: number) {
  return RANKS.find((r) => score >= r.min)!;
}

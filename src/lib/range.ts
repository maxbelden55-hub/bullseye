/**
 * Builds a wide, deliberately off-centre answer range for a question.
 * Deterministic per question id, so everyone sees the same range.
 */
const STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 10];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function tidy(x: number) {
  return Number(x.toPrecision(6));
}

export function niceCeil(x: number): number {
  if (x <= 0) return 0;
  const mag = 10 ** Math.floor(Math.log10(x));
  for (const s of STEPS) if (s * mag >= x - 1e-9 * mag) return tidy(s * mag);
  return tidy(10 * mag);
}

export function niceFloor(x: number): number {
  if (x <= 0) return 0;
  const mag = 10 ** Math.floor(Math.log10(x));
  for (let i = STEPS.length - 1; i >= 0; i--) if (STEPS[i] * mag <= x + 1e-9 * mag) return tidy(STEPS[i] * mag);
  return tidy(mag);
}

export function makeRange(id: string, answer: number, unit?: string): { min: number; max: number } {
  const h = hash(id);
  // Where the answer sits inside the range: anywhere from 10% to 85% of the way up.
  const p = 0.1 + ((h % 1000) / 1000) * 0.75;
  // Most ranges start at zero; about one in four starts higher.
  const zeroMin = answer < 20 || (h >>> 10) % 4 !== 0;
  let min = 0;
  if (!zeroMin) {
    const lowFrac = 0.15 + (((h >>> 14) % 100) / 100) * 0.3;
    min = niceFloor(answer * lowFrac);
  }
  const target = min + (answer - min) / p;
  const lo = niceFloor(target), hi = niceCeil(target);
  let max = target / lo < hi / target ? lo : hi;
  const pos = () => (answer - min) / (max - min);
  while (pos() > 0.72) max = niceCeil(max * 1.1);
  if (Math.abs(pos() - 0.5) < 0.07) max = niceCeil(max * 1.3);
  if (unit === "%") max = Math.min(max, 100);
  return { min, max };
}

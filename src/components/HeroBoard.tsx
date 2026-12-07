"use client";

import { useEffect, useState } from "react";
import { Dartboard, type BoardDart } from "./Dartboard";

const SPOTS = [
  { x: 4, y: -6 },
  { x: -30, y: 18 },
  { x: 41, y: 33 },
  { x: -8, y: -2 },
  { x: 18, y: -58 },
  { x: -62, y: -30 },
  { x: 2, y: 3 },
];

/** Home screen board: darts keep landing, a few at a time. */
export function HeroBoard({ reduced }: { reduced: boolean }) {
  const [n, setN] = useState(reduced ? 3 : 0);
  const [shake, setShake] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const first = setTimeout(() => setN(1), 500);
    const t = setInterval(() => setN((x) => x + 1), 2400);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [reduced]);

  const darts: BoardDart[] = [];
  for (let i = Math.max(0, n - 3); i < n; i++) {
    const s = SPOTS[i % SPOTS.length];
    darts.push({ key: `h${i}`, ...s, throwIn: !reduced && i === n - 1, flight: i % 2 ? "var(--blue)" : "var(--red)" });
  }

  return <Dartboard darts={darts} shakeKey={shake} reduced={reduced} onImpact={() => setShake((s) => s + 1)} title="Bullseye dartboard" />;
}

"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import { mulberry32 } from "@/lib/rng";

const COLORS = ["var(--gold)", "var(--red)", "var(--blue)", "var(--ink)", "#f4d27a"];

export function Confetti({ count = 70, seed = 7 }: { count?: number; seed?: number }) {
  const pieces = useMemo(() => {
    const rand = mulberry32(seed);
    return Array.from({ length: count }, (_, i) => {
        const angle = rand() * Math.PI * 2;
        const power = 140 + rand() * 260;
        return {
          i,
          dx: Math.cos(angle) * power,
          up: -Math.abs(Math.sin(angle) * power) - 80,
          fall: 380 + rand() * 320,
          rot: (rand() - 0.5) * 900,
          w: 6 + rand() * 6,
          h: 8 + rand() * 10,
          color: COLORS[i % COLORS.length],
          delay: rand() * 0.08,
          round: rand() < 0.3,
        };
      });
  }, [count, seed]);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p) => (
        <motion.span
          key={p.i}
          className="absolute left-1/2 top-[38%] block"
          style={{ width: p.w, height: p.round ? p.w : p.h, background: p.color, borderRadius: p.round ? 999 : 2 }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          animate={{ x: [0, p.dx * 0.8, p.dx], y: [0, p.up, p.fall], rotate: p.rot, opacity: [1, 1, 0] }}
          transition={{ duration: 1.8, delay: p.delay, ease: ["easeOut", "easeIn"], times: [0, 0.35, 1] }}
        />
      ))}
    </div>
  );
}

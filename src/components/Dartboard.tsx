"use client";

import { animate, motion, useAnimationControls, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useId, useRef } from "react";

export interface BoardDart {
  key: string;
  x: number; // board units, radius 100
  y: number;
  label?: string | number;
  faded?: boolean;
  /** Fly in from the foreground when mounted. */
  throwIn?: boolean;
  flight?: string; // flight colour
  /** Draw a numbered pin instead of a full dart (final results board). */
  pin?: boolean;
  /** Draw the "typical guess" marker (where other players' median guess landed). */
  crowd?: boolean;
}

interface Props {
  darts?: BoardDart[];
  size?: number | string;
  /** Changing this value shakes the board. */
  shakeKey?: number;
  celebrate?: boolean;
  reduced?: boolean;
  onImpact?: (key: string) => void;
  className?: string;
  title?: string;
}

const RINGS: { r: number; fill: string }[] = [
  { r: 100, fill: "var(--ring-white)" },
  { r: 75, fill: "var(--ring-black)" },
  { r: 50, fill: "var(--blue)" },
  { r: 25, fill: "var(--red)" },
  { r: 10, fill: "var(--gold)" },
];

/** The Bullseye target. SVG so darts can be placed precisely at any size. */
export function Dartboard({ darts = [], size = "100%", shakeKey = 0, celebrate, reduced, onImpact, className, title = "Dartboard" }: Props) {
  const controls = useAnimationControls();
  const first = useRef(true);
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) return;
    void controls.start({
      x: [0, -5, 5, -3, 2, 0],
      y: [0, 2, -2, 1, 0, 0],
      rotate: [0, -0.8, 0.8, -0.4, 0],
      transition: { duration: 0.38, ease: "easeOut" },
    });
  }, [shakeKey, reduced, controls]);

  return (
    <motion.div animate={controls} className={className} style={{ width: size, aspectRatio: "1 / 1", position: "relative" }}>
      <svg viewBox="-130 -130 260 260" width="100%" height="100%" role="img" aria-label={title} style={{ overflow: "visible", display: "block" }}>
        <defs>
          <radialGradient id={`glow-${uid}`}>
            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Cast shadow */}
        <circle cx="0" cy="6" r="108" fill="rgba(0,0,0,0.13)" />
        {/* Rim */}
        <circle r="108" fill="var(--board-rim)" />
        {Array.from({ length: 20 }, (_, i) => {
          const a = (i / 20) * Math.PI * 2;
          return <circle key={i} cx={Math.cos(a) * 104} cy={Math.sin(a) * 104} r="1.1" fill="var(--ring-white)" opacity="0.35" />;
        })}
        {RINGS.map((ring) => (
          <circle key={ring.r} r={ring.r} fill={ring.fill} stroke="var(--board-line)" strokeWidth="0.8" />
        ))}
        {/* Fine wire lines give it a dartboard feel */}
        {Array.from({ length: 4 }, (_, i) => {
          const a = (i / 4) * Math.PI + Math.PI / 8;
          return (
            <line key={i} x1={Math.cos(a) * -100} y1={Math.sin(a) * -100} x2={Math.cos(a) * 100} y2={Math.sin(a) * 100} stroke="var(--board-line)" strokeWidth="0.5" opacity="0.5" />
          );
        })}
        <circle r="2.2" fill="var(--board-rim)" opacity="0.65" />

        {celebrate && (
          <motion.circle
            r={40}
            fill={`url(#glow-${uid})`}
            initial={{ opacity: 0, scale: 0.3 }}
            animate={reduced ? { opacity: 0.8, scale: 1 } : { opacity: [0, 1, 0.65, 1, 0.75], scale: [0.3, 1.25, 1, 1.15, 1] }}
            transition={{ duration: 1.4 }}
          />
        )}

        {darts.map((d) => (
          d.crowd ? <CrowdMark key={d.key} dart={d} reduced={reduced} /> : d.pin ? <Pin key={d.key} dart={d} /> : <Dart key={d.key} dart={d} reduced={reduced} onImpact={onImpact} />
        ))}
      </svg>
    </motion.div>
  );
}

function CrowdMark({ dart, reduced }: { dart: BoardDart; reduced?: boolean }) {
  return (
    <g transform={`translate(${dart.x} ${dart.y})`}>
      <motion.g initial={reduced ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, delay: 0.25 }}>
        <title>Typical guess from other players</title>
        <circle r="7" fill="var(--surface)" fillOpacity="0.9" stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="2.4 1.8" />
        <g fill="var(--ink)">
          <circle cx="-2.2" cy="-1.6" r="1.6" />
          <circle cx="2.2" cy="-1.6" r="1.6" />
          <path d="M-5 3.6 a2.8 2.6 0 0 1 5.6 0 Z M-0.6 3.6 a2.8 2.6 0 0 1 5.6 0 Z" />
        </g>
      </motion.g>
    </g>
  );
}

function Pin({ dart }: { dart: BoardDart }) {
  return (
    <g transform={`translate(${dart.x} ${dart.y})`}>
      <circle r="7.2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.6" />
      <text y="3" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="var(--ink)" style={{ fontFamily: "var(--font-display)" }}>
        {dart.label}
      </text>
    </g>
  );
}

function Dart({ dart, reduced, onImpact }: { dart: BoardDart; reduced?: boolean; onImpact?: (key: string) => void }) {
  const fly = !!dart.throwIn && !reduced;
  const p = useMotionValue(fly ? 0 : 1);
  const wobble = useMotionValue(0);
  const ripple = useMotionValue(fly ? 0 : 1);

  const transform = useTransform([p, wobble], ([v, w]: number[]) => {
    const k = 1 - v;
    const tx = dart.x + k * 46;
    const ty = dart.y + k * 210;
    const s = 1 + k * 2.8;
    const rot = -k * 28 + w;
    return `translate(${tx} ${ty}) rotate(${rot}) scale(${s})`;
  });
  const opacity = useTransform(p, [0, 0.12, 1], [0, 1, 1]);
  const rippleR = useTransform(ripple, [0, 1], [2, 16]);
  // SVG transform strings are written straight to the attribute (framer would treat them as CSS).
  const gRef = useRef<SVGGElement>(null);
  useEffect(() => {
    const set = (v: string) => gRef.current?.setAttribute("transform", v);
    set(transform.get());
    return transform.on("change", set);
  }, [transform]);
  const rippleO = useTransform(ripple, [0, 0.1, 1], [0, 0.55, 0]);

  useEffect(() => {
    let cancelled = false;
    if (!dart.throwIn) return;
    if (reduced) {
      onImpact?.(dart.key);
      return;
    }
    const run = async () => {
      await animate(p, 1, { duration: 0.5, ease: [0.45, 0, 0.85, 0.5] });
      if (cancelled) return;
      onImpact?.(dart.key);
      void animate(ripple, [0, 1], { duration: 0.5, ease: "easeOut" });
      await animate(wobble, [0, -9, 6, -3, 1.5, 0], { duration: 0.5, ease: "easeOut" });
    };
    void run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flight = dart.flight ?? "var(--red)";
  return (
    <g opacity={dart.faded ? 0.45 : 1}>
      {fly && <motion.circle cx={dart.x} cy={dart.y} r={rippleR} fill="none" stroke="var(--ink)" strokeWidth="1.2" style={{ opacity: rippleO }} />}
      <motion.g ref={gRef} style={{ opacity }}>
        {/* hole shadow */}
        <circle r="2.3" fill="rgba(0,0,0,0.45)" />
        {/* Dart sticking out toward the viewer, drawn tip-at-origin */}
        <g transform="scale(0.85)">
          <line x1="0" y1="0" x2="5" y2="-7" stroke="#b9b4ab" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="5" y1="-7" x2="13" y2="-18" stroke="#2a2825" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="7" y1="-10" x2="11" y2="-15.5" stroke="#8e887f" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
          <line x1="13" y1="-18" x2="20" y2="-28" stroke="#2a2825" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M18 -26 L31 -32 L25 -38 L22 -33 Z" fill={flight} stroke="rgba(0,0,0,0.35)" strokeWidth="0.6" />
          <path d="M18 -26 L13 -39 L21 -40 L22 -33 Z" fill={flight} stroke="rgba(0,0,0,0.35)" strokeWidth="0.6" opacity="0.85" />
        </g>
        {dart.label !== undefined && (
          <g transform="translate(-11 8)">
            <circle r="7" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.4" />
            <text y="2.9" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="var(--ink)" style={{ fontFamily: "var(--font-display)" }}>
              {dart.label}
            </text>
          </g>
        )}
      </motion.g>
    </g>
  );
}

/** Small brand mark: the target with a dart in the gold. */
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg viewBox="-112 -112 224 224" width={size} height={size} aria-hidden="true">
      <circle r="108" fill="var(--board-rim)" />
      {RINGS.map((ring) => (
        <circle key={ring.r} r={ring.r} fill={ring.fill} />
      ))}
      <g transform="translate(3 -3) scale(2.1)">
        <line x1="0" y1="0" x2="13" y2="-18" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
        <path d="M14 -20 L30 -27 L24 -36 Z" fill="var(--ink)" />
      </g>
    </svg>
  );
}

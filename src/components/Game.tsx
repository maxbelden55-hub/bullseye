"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { client } from "@/lib/client";
import { SECONDS_PER_QUESTION } from "@/lib/config";
import { crowdPosition, dartPosition } from "@/lib/scoring";
import { sfx } from "@/lib/sound";
import type { GameState } from "@/lib/storage";
import type { PublicQuestion, RoundResult } from "@/lib/types";
import { Confetti } from "./Confetti";
import { Dartboard, type BoardDart } from "./Dartboard";
import { ProgressDots, ZONE_COLOR } from "./ProgressDots";
import { QuestionCard } from "./QuestionCard";
import { ScoreReveal } from "./ScoreReveal";
import { TimerBar } from "./Timer";

type Phase = "input" | "throwing" | "revealed";

interface Props {
  state: GameState;
  questions: PublicQuestion[];
  onChange: (g: GameState) => void;
  onFinish: (g: GameState) => void;
  sound: boolean;
  reduced: boolean;
  topBar: ReactNode;
}

export function Game({ state, questions, onChange, onFinish, sound, reduced, topBar }: Props) {
  const [g, setG] = useState(state);
  const [phase, setPhase] = useState<Phase>(state.results.length > state.index ? "revealed" : "input");
  const [flyingKey, setFlyingKey] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [float, setFloat] = useState<{ key: string; r: RoundResult } | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [banner, setBanner] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const lastTick = useRef(0);

  const total = questions.length;
  const q = questions[g.index];
  const current = g.results[g.index];
  const score = g.results.reduce((a, r) => a + r.points, 0);

  const update = useCallback(
    (next: GameState) => {
      setG(next);
      onChange(next);
    },
    [onChange],
  );

  // Start (or resume) the clock for the question on screen.
  const timerReady = g.timer?.index === g.index;
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- stamps the start time once per question
    if (phase === "input" && !timerReady && q) update({ ...g, timer: { index: g.index, startedAt: Date.now() } });
  }, [phase, timerReady, q, g, update]);

  const elapsed = timerReady ? (now - g.timer!.startedAt) / 1000 : 0;
  const remaining = Math.min(SECONDS_PER_QUESTION, SECONDS_PER_QUESTION - elapsed);

  const onThrow = useCallback(
    async (guess: number | null, timedOut = false) => {
      if (phase !== "input" || !q) return;
      setPhase("throwing");
      if (sound) {
        sfx.unlock();
        sfx.whoosh();
      }
      const seconds = Math.min(SECONDS_PER_QUESTION, g.timer?.index === g.index ? (Date.now() - g.timer.startedAt) / 1000 : 0);
      let r: RoundResult;
      try {
        r = await client.guess({ mode: g.mode, day: g.mode === "daily" ? g.key : undefined, questionId: q.id, guess, seconds, timedOut });
      } catch (e) {
        setError(e instanceof Error && e.message ? e.message : "Couldn't reach the server.");
        // Brief pause so a lost connection doesn't retry in a tight loop when the clock has run out.
        setTimeout(() => setPhase("input"), 1500);
        return;
      }
      setError("");
      // Locked in immediately: refreshing mid-flight keeps the answer.
      update({ ...g, results: [...g.results, r] });
      setFlyingKey(`${q.id}-${g.index}`);
    },
    [phase, q, sound, g, update],
  );

  // Tick the clock; when it hits zero, throw whatever is typed.
  useEffect(() => {
    if (phase !== "input" || !timerReady) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      const left = SECONDS_PER_QUESTION - (n - g.timer!.startedAt) / 1000;
      const whole = Math.ceil(left);
      if (sound && whole <= 5 && whole > 0 && whole !== lastTick.current) {
        lastTick.current = whole;
        sfx.tick();
      }
      if (left <= 0) {
        clearInterval(t);
        const n2 = Number(value);
        void onThrow(value && Number.isFinite(n2) ? n2 : null, true);
      }
    }, 100);
    return () => clearInterval(t);
  }, [phase, timerReady, g.timer, value, sound, onThrow]);

  const onImpact = useCallback(
    (key: string) => {
      if (key !== flyingKey) return;
      const r = g.results[g.index];
      if (!r) return;
      setShake((s) => s + 1);
      setFloat({ key, r });
      if (r.exact) {
        setCelebrate(true);
        setBanner(true);
        setTimeout(() => setBanner(false), 1700);
      }
      if (sound) {
        if (r.exact) sfx.bullseye();
        else if (r.zone === "miss") sfx.miss();
        else sfx.thud();
      }
      setTimeout(() => setPhase("revealed"), reduced ? 0 : 260);
    },
    [flyingKey, g.results, g.index, sound, reduced],
  );

  const next = useCallback(() => {
    setFlyingKey(null);
    setFloat(null);
    setCelebrate(false);
    setBanner(false);
    setValue("");
    lastTick.current = 0;
    const isLast = g.index + 1 >= total;
    const nextState = { ...g, index: isLast ? g.index : g.index + 1, done: isLast };
    update(nextState);
    if (isLast) onFinish(nextState);
    else setPhase("input");
  }, [g, update, onFinish, total]);

  // Enter advances once the answer is showing.
  useEffect(() => {
    if (phase !== "revealed") return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) next();
    };
    const t = setTimeout(() => window.addEventListener("keydown", k), 200);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", k);
    };
  }, [phase, next]);

  const darts: BoardDart[] = useMemo(
    () =>
      g.results.map((r, i) => {
        const pos = dartPosition(r);
        const key = `${r.id}-${i}`;
        return { key, ...pos, faded: i < g.index, throwIn: key === flyingKey, flight: i === g.index ? "var(--red)" : "var(--blue)" } as BoardDart;
      }).concat(
        phase === "revealed" && current?.crowd ? [{ key: `crowd-${g.index}`, ...crowdPosition(current)!, crowd: true }] : [],
      ),
    [g.results, g.index, flyingKey, phase, current],
  );

  if (!q) return null;

  const floatPos = float ? dartPosition(float.r) : null;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col px-4 pb-6">
      {topBar}
      <div className="mt-1 flex items-center justify-between">
        <div className="text-sm font-bold">
          Round <span className="tabular">{g.index + 1}</span>
          <span className="text-muted">/{total}</span>
        </div>
        <ProgressDots total={total} results={g.results} current={g.index} />
        <div className="text-right text-sm font-bold">
          <span className="text-muted">Score </span>
          <motion.span key={score} className="tabular inline-block" initial={reduced ? false : { scale: 1.35 }} animate={{ scale: 1 }}>
            {score}
          </motion.span>
        </div>
      </div>

      <div className="relative mx-auto my-3 w-full" style={{ maxWidth: phase === "revealed" ? 240 : 300, transition: "max-width .35s ease" }}>
        <Dartboard darts={darts} shakeKey={shake} celebrate={celebrate} reduced={reduced} onImpact={onImpact} title={`Dartboard, round ${g.index + 1}`} />
        <AnimatePresence>
          {float && floatPos && (
            <motion.div
              key={float.key}
              className="pointer-events-none absolute z-10 -ml-7 w-14 rounded-full bg-surface py-0.5 text-center text-xl font-black tabular"
              style={{
                left: `${((floatPos.x + 130) / 260) * 100}%`,
                top: `${((floatPos.y + 130) / 260) * 100}%`,
                color: float.r.zone === "white" || float.r.zone === "miss" || float.r.zone === "black" ? "var(--ink)" : ZONE_COLOR[float.r.zone],
                boxShadow: "var(--shadow), inset 0 0 0 2px currentColor",
              }}
              initial={{ opacity: 0, y: -10, scale: 0.6 }}
              animate={reduced ? { opacity: [0, 1, 0] } : { opacity: [0, 1, 1, 0], y: [-10, -48, -60, -72], scale: [0.6, 1.15, 1, 1] }}
              transition={{ duration: 1.3, times: [0, 0.2, 0.7, 1] }}
            >
              +{float.r.points}
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {banner && (
            <motion.div
              className="pointer-events-none absolute inset-0 z-20 grid place-items-center"
              initial={{ opacity: 0, scale: 0.4, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: -4 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 14 }}
            >
              <span
                className="rounded-2xl bg-gold px-4 py-2 text-[2.3rem] font-black tracking-tight text-[#24211e] sm:text-[2.6rem]"
                style={{ boxShadow: "0 5px 0 #b9831a, 0 14px 30px -8px rgba(0,0,0,.45)" }}
              >
                BULLSEYE!
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {celebrate && !reduced && <Confetti seed={g.index + 1} />}

      <div>
        {phase === "revealed" && current ? (
          <ScoreReveal key={`r-${g.index}`} q={q} r={current} isLast={g.index + 1 >= total} onNext={next} reduced={reduced} />
        ) : (
          <QuestionCard
            key={q.id}
            q={q}
            hard={g.hard}
            disabled={phase !== "input"}
            value={value}
            setValue={setValue}
            onThrow={(n) => void onThrow(n)}
            error={error}
            timer={<TimerBar remaining={phase === "input" ? remaining : Math.max(0, remaining)} stopped={phase !== "input"} />}
          />
        )}
      </div>
    </div>
  );
}

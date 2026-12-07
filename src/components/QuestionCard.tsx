"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatNumber } from "@/lib/scoring";
import type { PublicQuestion } from "@/lib/types";
import { NumberInput } from "./NumberInput";

interface Props {
  q: PublicQuestion;
  disabled: boolean;
  hard?: boolean;
  value: string;
  setValue: (v: string) => void;
  onThrow: (guess: number) => void;
  timer?: ReactNode;
  error?: string;
}

export function QuestionCard({ q, disabled, hard, value, setValue, onThrow, timer, error }: Props) {
  const [invalid, setInvalid] = useState(false);
  const [nudge, setNudge] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus without popping the mobile keyboard over the board on first paint.
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }, [q.id]);

  const submit = () => {
    if (disabled) return;
    const n = Number(value);
    if (!value || !Number.isFinite(n)) {
      setInvalid(true);
      setNudge((x) => x + 1);
      input.current?.focus();
      return;
    }
    input.current?.blur();
    onThrow(n);
  };

  const unit = q.unit;
  return (
    <motion.section
      key={q.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="card w-full p-4 sm:p-5"
      aria-live="polite"
    >
      {timer && <div className="mb-3">{timer}</div>}
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-muted">{q.category}</span>
        <span className="text-xs font-semibold capitalize text-muted">{q.difficulty}</span>
      </div>
      <h2 className="text-balance text-[1.3rem] font-extrabold leading-snug tracking-tight sm:text-[1.4rem]">{q.question}</h2>
      {!hard && q.rangeMin !== undefined && q.rangeMax !== undefined ? (
        <p className="tabular mt-2 inline-flex items-center gap-2 rounded-full bg-bg px-3 py-1 text-sm font-semibold">
          <span className="text-muted">Range</span>
          <span>
            {q.prefix}
            {formatNumber(q.rangeMin)} – {q.prefix}
            {formatNumber(q.rangeMax)}
            {q.unit === "%" ? "%" : q.unit ? ` ${q.unit}` : ""}
          </span>
        </p>
      ) : hard ? (
        <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-bg px-3 py-1 text-sm font-semibold text-muted">Hard mode · no range</p>
      ) : null}
      <motion.div className="mt-3" animate={nudge ? { x: [0, -8, 8, -5, 5, 0] } : undefined} transition={{ duration: 0.3 }} key={nudge}>
        <NumberInput
          ref={input}
          value={value}
          onChange={(v) => {
            setValue(v);
            setInvalid(false);
          }}
          onSubmit={submit}
          disabled={disabled}
          prefix={q.prefix}
          unit={unit}
          invalid={invalid}
        />
      </motion.div>
      <button className="btn btn-primary mt-3 w-full text-lg" onClick={submit} disabled={disabled}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="0.8" fill="currentColor" />
        </svg>
        Throw dart
      </button>
      {error && (
        <p className="mt-2 text-center text-sm font-semibold text-red" role="alert">
          {error} Try again.
        </p>
      )}
    </motion.section>
  );
}

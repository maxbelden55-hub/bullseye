"use client";

import { forwardRef } from "react";

/** Keeps digits and one decimal point, and shows thousands separators as you type. */
export function cleanNumber(raw: string): string {
  let s = raw.replace(/[^\d.]/g, "");
  const dot = s.indexOf(".");
  if (dot !== -1) s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, "").slice(0, 3);
  s = s.replace(/^0+(?=\d)/, "");
  return s.slice(0, 16);
}

export function displayNumber(clean: string): string {
  if (!clean) return "";
  const [int, dec] = clean.split(".");
  const withCommas = (int || "0").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return dec !== undefined ? `${withCommas}.${dec}` : withCommas;
}

interface Props {
  value: string; // cleaned
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  prefix?: string;
  unit?: string;
  invalid?: boolean;
}

export const NumberInput = forwardRef<HTMLInputElement, Props>(function NumberInput({ value, onChange, onSubmit, disabled, prefix, unit, invalid }, ref) {
  return (
    <label
      className="flex items-center gap-2 rounded-2xl bg-bg px-4 transition-shadow focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-blue"
      style={{
        height: 64,
        boxShadow: invalid ? "inset 0 0 0 2.5px var(--red)" : "inset 0 0 0 2px var(--line)",
        opacity: disabled ? 0.6 : 1,
      }}
    >
      {prefix && <span className="text-2xl font-bold text-muted">{prefix}</span>}
      <input
        ref={ref}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        enterKeyHint="go"
        aria-label="Your estimate"
        placeholder="Your guess"
        disabled={disabled}
        value={displayNumber(value)}
        onChange={(e) => onChange(cleanNumber(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onSubmit();
          }
        }}
        className="tabular w-full min-w-0 bg-transparent focus-visible:outline-none text-[1.75rem] font-extrabold tracking-tight outline-none placeholder:font-semibold placeholder:text-muted/60"
      />
      {unit && <span className="shrink-0 text-base font-semibold text-muted">{unit}</span>}
    </label>
  );
});

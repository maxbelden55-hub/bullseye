"use client";

export function HardModeToggle({ on, onChange, note }: { on: boolean; onChange: (v: boolean) => void; note?: string }) {
  return (
    <div className="w-full">
      <button
        role="switch"
        aria-checked={on}
        onClick={() => onChange(!on)}
        className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl bg-surface px-4 text-left"
        style={{ boxShadow: "inset 0 0 0 2px var(--line)" }}
      >
        <span>
          <span className="block font-bold">Hard mode</span>
          <span className="block text-xs text-muted">No answer ranges. Just you and the number.</span>
        </span>
        <span className="relative h-7 w-12 shrink-0 rounded-full transition-colors" style={{ background: on ? "var(--red)" : "var(--line)" }}>
          <span className="absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all" style={{ left: on ? 24 : 4 }} />
        </span>
      </button>
      {note && <p className="mt-1 text-left text-xs text-muted">{note}</p>}
    </div>
  );
}

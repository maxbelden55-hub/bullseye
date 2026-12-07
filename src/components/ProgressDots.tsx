import type { RoundResult, Zone } from "@/lib/types";

export const ZONE_COLOR: Record<Zone, string> = {
  yellow: "var(--gold)",
  red: "var(--red)",
  blue: "var(--blue)",
  black: "var(--ring-black)",
  white: "var(--ring-white)",
  miss: "transparent",
};

export function ZoneDot({ zone, exact, size = 14 }: { zone: Zone; exact?: boolean; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        background: ZONE_COLOR[zone],
        boxShadow: zone === "miss" ? "inset 0 0 0 2px var(--muted)" : "inset 0 0 0 1.5px rgba(0,0,0,0.25)",
        outline: exact ? "2px solid var(--gold)" : undefined,
        outlineOffset: exact ? 2 : undefined,
      }}
    />
  );
}

export function ProgressDots({ total, results, current }: { total: number; results: RoundResult[]; current: number }) {
  return (
    <ol className="flex items-center justify-center gap-2" aria-label={`Round ${current + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) => {
        const r = results[i];
        return (
          <li key={i} className="grid place-items-center" style={{ width: 18, height: 18 }}>
            {r ? (
              <ZoneDot zone={r.zone} exact={r.exact} size={14} />
            ) : (
              <span
                className="block rounded-full transition-all"
                style={{
                  width: i === current ? 14 : 10,
                  height: i === current ? 14 : 10,
                  background: i === current ? "transparent" : "var(--line)",
                  boxShadow: i === current ? "inset 0 0 0 2.5px var(--ink)" : undefined,
                }}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

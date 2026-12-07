import { MAX_SCORE, ROUNDS, SECONDS_PER_QUESTION } from "@/lib/config";
import { Modal } from "./Modal";
import { ZONE_COLOR } from "./ProgressDots";
import type { Zone } from "@/lib/types";

const LEGEND: { zone: Zone; label: string; pts: string }[] = [
  { zone: "yellow", label: "Within 10%", pts: "90–100" },
  { zone: "red", label: "Within 25%", pts: "75–89" },
  { zone: "blue", label: "Within 50%", pts: "50–74" },
  { zone: "black", label: "Within 75%", pts: "25–49" },
  { zone: "white", label: "Within 99%", pts: "1–24" },
  { zone: "miss", label: "Off the board", pts: "0" },
];

export function HowToPlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="How to play">
      <div className="space-y-4 text-[0.98rem] leading-relaxed">
        <p>
          Answer <b>{ROUNDS} number questions</b> by guessing as close as you can. No multiple choice. Every guess is a dart: the closer you are, the closer it lands to the bullseye.
        </p>
        <p>
          You have <b>{SECONDS_PER_QUESTION} seconds</b> per question; when time runs out, whatever you&apos;ve typed is thrown. You score <b>100 minus your percentage error</b>, so each question is worth up to 100 points and the best possible day is <b>{MAX_SCORE}</b>. Only an exact answer hits the true bullseye.
        </p>
        <ul className="grid gap-1.5 rounded-2xl bg-bg p-3">
          {LEGEND.map((l) => (
            <li key={l.zone} className="flex items-center gap-3">
              <span
                className="inline-block h-5 w-5 shrink-0 rounded-full"
                style={{ background: ZONE_COLOR[l.zone], boxShadow: l.zone === "miss" ? "inset 0 0 0 2px var(--muted)" : "inset 0 0 0 1.5px rgba(0,0,0,.25)" }}
              />
              <span className="flex-1">{l.label}</span>
              <span className="tabular font-bold">{l.pts} pts</span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">
          Example: the answer is 200. Guess 180 and you&apos;re 10% off, for 90 points. Guess 400 and you&apos;re 100% off, for 0.
        </p>
        <p className="text-sm text-muted">Each question shows a wide range the answer falls inside, and the answer could sit anywhere in it. Turn on <b>Hard mode</b> to play without ranges.</p>
        <p className="text-sm text-muted">Everyone gets the same questions each day. A new challenge unlocks at midnight your local time. Want more? Play unlimited practice rounds.</p>
      </div>
    </Modal>
  );
}

import { LogoMark } from "./Dartboard";

export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const mark = size === "lg" ? 44 : size === "md" ? 34 : 26;
  const text = size === "lg" ? "text-[2.1rem]" : size === "md" ? "text-[1.6rem]" : "text-[1.25rem]";
  return (
    <span className="inline-flex items-center gap-2 select-none">
      <LogoMark size={mark} />
      <span className={`${text} font-black tracking-tight leading-none`}>Bullseye</span>
    </span>
  );
}

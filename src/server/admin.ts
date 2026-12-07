import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { QUESTIONS } from "@/data/questions";
import { CATEGORY_LIST } from "@/lib/catalog";
import { emptyAdmin, type AdminData, type AdminSnapshot } from "@/lib/adminData";
import { ROUNDS } from "@/lib/config";
import type { ThemeWeek } from "@/lib/themes";
import type { Question } from "@/lib/types";
import { db, must } from "./db";
import { invalidate, type QuestionRow } from "./game";

const TTL_MS = 12 * 3600_000;
const password = () => process.env.ADMIN_PASSWORD || "";
const sha = (s: string) => createHash("sha256").update(s).digest();
const sign = (exp: number) => createHmac("sha256", password()).update(`bullseye-admin.${exp}`).digest("base64url");

export function adminConfigured(): string | null {
  if (!password()) return "The editor needs an ADMIN_PASSWORD environment variable in Vercel.";
  if (!db()) return "The editor needs Supabase connected (SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_URL in Vercel).";
  return null;
}

export function checkPassword(attempt: string): string | null {
  if (!password() || !timingSafeEqual(sha(attempt), sha(password()))) return null;
  const exp = Date.now() + TTL_MS;
  return `${exp}.${sign(exp)}`;
}

export function authorized(req: Request): boolean {
  if (!password()) return false;
  const m = /^Bearer (\d+)\.([\w-]+)$/.exec(req.headers.get("authorization") ?? "");
  if (!m) return false;
  const exp = Number(m[1]);
  if (exp < Date.now()) return false;
  const a = Buffer.from(m[2]);
  const b = Buffer.from(sign(exp));
  return a.length === b.length && timingSafeEqual(a, b);
}

const builtIn = new Map(QUESTIONS.map((q) => [q.id, q]));

export async function loadSnapshot(): Promise<AdminSnapshot> {
  const s = db()!;
  const [rows, sets, weeks] = await Promise.all([
    s.from("questions").select("id,data,retired,verified_at,verified_note"),
    s.from("daily_sets").select("day,ids,pinned"),
    s.from("theme_weeks").select("data"),
  ]);
  const data = emptyAdmin();
  const frozen: Record<string, string[]> = {};
  for (const r of must(rows) as QuestionRow[]) {
    const q = { ...r.data, id: r.id };
    if (builtIn.has(r.id)) data.edits[r.id] = q;
    else data.added.push(q);
    if (r.retired) data.retired.push(r.id);
    if (r.verified_at) data.verified[r.id] = { at: r.verified_at, note: r.verified_note ?? undefined };
  }
  for (const r of must(sets) as { day: string; ids: string[]; pinned: boolean }[]) {
    if (r.pinned) data.schedule[r.day] = r.ids;
    else frozen[r.day] = r.ids;
  }
  data.themeWeeks = (must(weeks) as { data: ThemeWeek }[]).map((w) => w.data);
  return { builtIn: QUESTIONS, data, frozen };
}

const DIFFS = new Set(["easy", "medium", "hard"]);
function validQuestion(q: unknown): q is Question {
  const x = q as Question;
  return (
    !!x &&
    typeof x.id === "string" && /^[a-z0-9-]{2,80}$/.test(x.id) &&
    typeof x.question === "string" && x.question.trim().length > 0 && x.question.length <= 300 &&
    typeof x.answer === "number" && Number.isFinite(x.answer) && x.answer > 0 &&
    typeof x.unit === "string" &&
    CATEGORY_LIST.includes(x.category) &&
    DIFFS.has(x.difficulty) &&
    typeof x.fact === "string" &&
    !!x.source && typeof x.source.name === "string" && typeof x.source.url === "string" &&
    typeof x.approximate === "boolean"
  );
}

const isDayKey = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** Writes the editor's data to the database. Returns an error message, or null when saved. */
export async function saveSnapshot(input: Partial<AdminData>): Promise<string | null> {
  const s = db()!;
  const a: AdminData = { ...emptyAdmin(), ...input };
  const added = new Map((a.added ?? []).map((q) => [q.id, q]));
  const ids = new Set([...Object.keys(a.edits), ...added.keys(), ...a.retired, ...Object.keys(a.verified)]);
  const retired = new Set(a.retired);
  const rows: (QuestionRow & { updated_at: string })[] = [];
  for (const id of ids) {
    const base = builtIn.get(id);
    const q = base ? { ...base, ...(a.edits[id] ?? {}), id } : added.get(id);
    if (!q) continue;
    if (!validQuestion(q)) return `Question "${id}" is missing something (question, a positive answer, category, level, fact or source).`;
    const v = a.verified[id];
    rows.push({ id, data: q, retired: retired.has(id), verified_at: v?.at ?? null, verified_note: v?.note ?? null, updated_at: new Date().toISOString() });
  }
  const known = new Set([...builtIn.keys(), ...added.keys()]);
  for (const [day, dayIds] of Object.entries(a.schedule)) {
    if (!isDayKey(day)) return `Bad date ${day}.`;
    if (dayIds.length !== ROUNDS || dayIds.some((id) => !known.has(id))) return `The pinned set for ${day} needs exactly ${ROUNDS} existing questions.`;
  }

  // Questions
  if (rows.length) must(await s.from("questions").upsert(rows, { onConflict: "id" }));
  const existing = must(await s.from("questions").select("id")) as { id: string }[];
  const gone = existing.map((r) => r.id).filter((id) => !ids.has(id));
  if (gone.length) must(await s.from("questions").delete().in("id", gone));

  // Pinned days. Unpinning a day that may already have been played keeps its frozen set.
  const pinned = Object.entries(a.schedule).map(([day, dayIds]) => ({ day, ids: dayIds, pinned: true }));
  if (pinned.length) must(await s.from("daily_sets").upsert(pinned, { onConflict: "day" }));
  const was = must(await s.from("daily_sets").select("day").eq("pinned", true)) as { day: string }[];
  const cutoff = new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10);
  for (const { day } of was) {
    if (a.schedule[day]) continue;
    if (day >= cutoff) must(await s.from("daily_sets").delete().eq("day", day));
    else must(await s.from("daily_sets").update({ pinned: false }).eq("day", day));
  }

  // Theme weeks
  must(await s.from("theme_weeks").delete().neq("id", ""));
  const weeks = (a.themeWeeks ?? []).filter((w) => w && typeof w.id === "string" && typeof w.name === "string");
  if (weeks.length) must(await s.from("theme_weeks").insert(weeks.map((w) => ({ id: w.id, data: w }))));

  invalidate();
  return null;
}

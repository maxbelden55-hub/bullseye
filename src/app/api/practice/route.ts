import { connection } from "next/server";
import { CATEGORY_LIST } from "@/lib/catalog";
import { matchesFilter, pickPractice } from "@/lib/practice";
import { toPublic } from "@/lib/schedule";
import type { Category, Difficulty } from "@/lib/types";
import { gameState, protectedIds } from "@/server/game";
import { handle, json } from "@/server/http";

export async function GET(req: Request) {
  await connection();
  return handle(async () => {
    const p = new URL(req.url).searchParams;
    const categories = (p.get("cats") ?? "").split(",").filter((c): c is Category => CATEGORY_LIST.includes(c as Category));
    const d = p.get("diff");
    const difficulty: Difficulty | "any" = d === "easy" || d === "medium" || d === "hard" ? d : "any";
    const recent = (p.get("recent") ?? "").split(",").filter(Boolean);
    const hard = p.get("hard") === "1";
    const [st, prot] = await Promise.all([gameState(), protectedIds()]);
    const pool = st.bank.filter((q) => !prot.has(q.id) && matchesFilter(q, { categories, difficulty }));
    return json(pickPractice(pool, recent).map((q) => toPublic(q, hard)));
  });
}

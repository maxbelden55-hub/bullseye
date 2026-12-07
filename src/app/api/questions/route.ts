import { connection } from "next/server";
import { toPublic } from "@/lib/schedule";
import { findQuestion } from "@/server/game";
import { handle, json } from "@/server/http";

/** Questions by id (no answers), used to resume a game after a reload. */
export async function GET(req: Request) {
  await connection();
  return handle(async () => {
    const p = new URL(req.url).searchParams;
    const ids = (p.get("ids") ?? "").split(",").filter(Boolean).slice(0, 20);
    const hard = p.get("hard") === "1";
    const qs = (await Promise.all(ids.map(findQuestion))).filter((q) => q !== null);
    return json(qs.map((q) => toPublic(q, hard)));
  });
}

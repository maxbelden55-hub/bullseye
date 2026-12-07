import { connection } from "next/server";
import { challengeNumber } from "@/lib/daily";
import { toPublic } from "@/lib/schedule";
import { db } from "@/server/db";
import { dailySet, findQuestion } from "@/server/game";
import { dayAllowed, fail, handle, isDay, json } from "@/server/http";

export async function GET(req: Request) {
  await connection();
  return handle(async () => {
    const p = new URL(req.url).searchParams;
    const day = p.get("day");
    if (!isDay(day) || !dayAllowed(day)) return fail("That isn't today's challenge.");
    const hard = p.get("hard") === "1";
    const { ids, theme } = await dailySet(day);
    const qs = (await Promise.all(ids.map(findQuestion))).filter((q) => q !== null);
    return json({ day, number: challengeNumber(day), theme, questions: qs.map((q) => toPublic(q, hard)), online: !!db() });
  });
}

import { connection } from "next/server";
import { db } from "@/server/db";
import { fail, handle, isDay, isUuid, json } from "@/server/http";
import { leaderboard } from "@/server/social";

export async function GET(req: Request) {
  await connection();
  return handle(async () => {
    if (!db()) return json(null);
    const p = new URL(req.url).searchParams;
    const day = p.get("day");
    const player = p.get("player");
    if (!isDay(day)) return fail("Bad day.");
    return json(await leaderboard(day, isUuid(player) ? player : ""));
  });
}

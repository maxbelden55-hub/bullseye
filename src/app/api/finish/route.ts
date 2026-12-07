import { rankFor } from "@/lib/config";
import { db, must } from "@/server/db";
import { body, dayAllowed, fail, handle, isDay, isUuid, json } from "@/server/http";
import { forgetLeaderboard } from "@/server/social";

/** Records the official daily score (sum of the stored throws) and says how it compares. */
export async function POST(req: Request) {
  return handle(async () => {
    const a = await body<{ day: string; hard: boolean; playerId: string }>(req);
    const s = db();
    if (!s) return json(null);
    if (!isDay(a.day) || !dayAllowed(a.day) || !isUuid(a.playerId)) return fail("Bad request.");
    const day = a.day;
    const rows = must(await s.from("round_guesses").select("points").eq("day", day).eq("player_id", a.playerId)) as { points: number }[];
    if (!rows.length) return fail("No throws recorded for today.");
    const total = rows.reduce((t, r) => t + r.points, 0);
    must(await s.from("plays").upsert({ day, player_id: a.playerId, score: total, hard: !!a.hard }, { onConflict: "day,player_id", ignoreDuplicates: true }));
    const mine = must(await s.from("plays").select("score").eq("day", day).eq("player_id", a.playerId).single()) as { score: number };
    const count = async (f: (q: ReturnType<typeof base>) => ReturnType<typeof base>) => {
      const r = await f(base());
      if (r.error) throw new Error(r.error.message);
      return r.count ?? 0;
    };
    const base = () => s.from("plays").select("*", { count: "exact", head: true }).eq("day", day);
    const [players, lower, higher] = await Promise.all([count((q) => q), count((q) => q.lt("score", mine.score)), count((q) => q.gt("score", mine.score))]);
    forgetLeaderboard();
    return json({
      score: mine.score,
      players,
      percentile: players > 1 ? Math.round((lower / (players - 1)) * 100) : null,
      rank: higher + 1,
      title: rankFor(mine.score).name,
    });
  });
}

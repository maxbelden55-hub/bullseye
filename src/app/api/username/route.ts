import { db } from "@/server/db";
import { body, fail, handle, isUuid, json } from "@/server/http";
import { forgetLeaderboard } from "@/server/social";

const BLOCKED = /(fuck|shit|cunt|nigg|fag|bitch|whore|slut|rape|nazi|hitler|porn|dick|cock|pussy)/i;

export async function POST(req: Request) {
  return handle(async () => {
    const s = db();
    if (!s) return json({ ok: false, error: "Leaderboards aren't switched on yet." });
    const a = await body<{ name: string; playerId: string }>(req);
    if (!isUuid(a.playerId)) return fail("Bad request.");
    const name = typeof a.name === "string" ? a.name.trim() : "";
    if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) return json({ ok: false, error: "Use 3 to 16 letters, numbers or underscores." });
    if (BLOCKED.test(name)) return json({ ok: false, error: "Please pick a different name." });
    const r = await s.from("players").upsert({ id: a.playerId, username: name }, { onConflict: "id" });
    if (r.error) return json({ ok: false, error: r.error.code === "23505" ? "That name is taken." : "Couldn't save that name." });
    forgetLeaderboard();
    return json({ ok: true });
  });
}

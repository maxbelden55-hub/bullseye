import { SECONDS_PER_QUESTION } from "@/lib/config";
import type { GuessArgs } from "@/lib/client/types";
import { scoreNoGuess, scoreRound } from "@/lib/scoring";
import type { Question, Reveal, RoundResult } from "@/lib/types";
import { db, must } from "@/server/db";
import { dailySet, findQuestion, protectedIds } from "@/server/game";
import { body, dayAllowed, fail, handle, isDay, isUuid, json } from "@/server/http";
import { crowdFor } from "@/server/social";

const reveal = (q: Question): Reveal => ({ id: q.id, answer: q.answer, fact: q.fact, source: q.source, approximate: q.approximate });
const score = (q: Question, guess: number | null) => (guess === null ? scoreNoGuess(reveal(q)) : scoreRound(guess, reveal(q)));

/** Scores a throw on the server. Daily throws are recorded once; the first one counts. */
export async function POST(req: Request) {
  return handle(async () => {
    const a = await body<GuessArgs & { playerId: string }>(req);
    if (typeof a.questionId !== "string") return fail("Missing question.");
    const guess = a.guess === null || a.guess === undefined ? null : Number(a.guess);
    if (guess !== null && (!Number.isFinite(guess) || guess < 0 || guess > 1e15)) return fail("That guess isn't a number we can score.");
    const seconds = Math.max(0, Math.min(SECONDS_PER_QUESTION, Number(a.seconds) || 0));
    const timedOut = a.timedOut === true;
    const q = await findQuestion(a.questionId);
    if (!q) return fail("Unknown question.", 404);

    if (a.mode !== "daily") {
      // Practice can't be used to peek at answers for the daily challenge.
      if ((await protectedIds()).has(q.id)) return fail("That question is in a daily challenge right now.", 403);
      return json({ ...score(q, guess), seconds, ...(timedOut ? { timedOut } : {}) } satisfies RoundResult);
    }

    const day = a.day;
    if (!isDay(day) || !dayAllowed(day)) return fail("That isn't today's challenge.");
    if (!(await dailySet(day)).ids.includes(q.id)) return fail("That question isn't in this challenge.");
    const s = db();
    if (!s || !isUuid(a.playerId)) return json({ ...score(q, guess), seconds, ...(timedOut ? { timedOut } : {}) } satisfies RoundResult);

    try {
      return json(await recordDaily(s, day, a.playerId, q, guess, seconds, timedOut));
    } catch (e) {
      console.error("Bullseye: couldn't record the throw.", e);
      return json({ ...score(q, guess), seconds, ...(timedOut ? { timedOut } : {}) } satisfies RoundResult);
    }
  });
}

async function recordDaily(s: NonNullable<ReturnType<typeof db>>, day: string, playerId: string, q: Question, guess: number | null, seconds: number, timedOut: boolean): Promise<RoundResult> {
  {
    must(await s.from("players").upsert({ id: playerId }, { onConflict: "id", ignoreDuplicates: true }));
    const first = score(q, guess);
    must(
      await s
        .from("round_guesses")
        .upsert({ day, player_id: playerId, question_id: q.id, guess, points: first.points, seconds }, { onConflict: "day,player_id,question_id", ignoreDuplicates: true }),
    );
    const stored = must(await s.from("round_guesses").select("guess,seconds").eq("day", day).eq("player_id", playerId).eq("question_id", q.id).single()) as {
      guess: number | string | null;
      seconds: number | null;
    };
    const storedGuess = stored.guess === null ? null : Number(stored.guess);
    const r = storedGuess === guess ? first : score(q, storedGuess);
    const crowd = await crowdFor(day, q.id, playerId);
    return {
      ...r,
      seconds: stored.seconds ?? seconds,
      ...(timedOut || storedGuess === null ? { timedOut: true } : {}),
      ...(crowd ? { crowd } : {}),
    };
  }
}

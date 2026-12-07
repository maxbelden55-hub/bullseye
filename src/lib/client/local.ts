/** Browser-only client for the single-file preview: no server, no shared scores. */
import { getBank } from "@/lib/adminStore";
import { dailyTheme, getDailyQuestions, getPracticeQuestions, getQuestionsByIds, revealAnswer } from "@/lib/api";
import { challengeNumber, dayIndex } from "@/lib/daily";
import { scoreNoGuess, scoreRound } from "@/lib/scoring";
import type { GameClient } from "./types";

export const client: GameClient = {
  async getDaily(day, hard) {
    return { day, number: challengeNumber(day), theme: dailyTheme(dayIndex(day))?.name ?? null, questions: await getDailyQuestions(day, hard), online: false };
  },
  getQuestions: (ids, hard) => getQuestionsByIds(ids, hard),
  async guess({ questionId, guess, seconds, timedOut }) {
    const reveal = await revealAnswer(questionId);
    const r = guess === null ? scoreNoGuess(reveal) : scoreRound(guess, reveal);
    return { ...r, seconds, ...(timedOut ? { timedOut: true } : {}) };
  },
  finishDaily: async () => null,
  getPractice: (f, recent, hard) => getPracticeQuestions(f, recent, hard),
  practiceCounts: async () => getBank().map((q) => ({ category: q.category, difficulty: q.difficulty })),
  leaderboard: async () => null,
  setUsername: async () => ({ ok: false, error: "Leaderboards need the online version." }),
};

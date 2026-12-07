import type { PracticeFilter } from "@/lib/api-types";
import type { Category, Difficulty, PublicQuestion, RoundResult } from "@/lib/types";

export interface DailyPayload {
  day: string;
  number: number;
  theme: string | null;
  questions: PublicQuestion[];
  /** True when shared scores (percentile, leaderboards) are available. */
  online: boolean;
}

export interface GuessArgs {
  mode: "daily" | "practice";
  day?: string;
  questionId: string;
  guess: number | null;
  seconds: number;
  timedOut: boolean;
}

export interface FinishResponse {
  score: number;
  players: number;
  /** Percent of other players today with a lower score. null when you're the only one so far. */
  percentile: number | null;
  rank: number;
}

export interface LeaderRow {
  rank: number;
  name: string;
  value: number;
  detail?: string;
  you?: boolean;
}

export interface Leaderboard {
  day: string;
  players: number;
  today: LeaderRow[];
  week: LeaderRow[];
  allTime: LeaderRow[];
  streaks: LeaderRow[];
  username: string | null;
  you?: { today?: LeaderRow; percentile?: number | null };
}

export interface GameClient {
  getDaily(day: string, hard: boolean): Promise<DailyPayload>;
  getQuestions(ids: string[], hard: boolean): Promise<PublicQuestion[]>;
  guess(args: GuessArgs): Promise<RoundResult>;
  finishDaily(day: string, hard: boolean): Promise<FinishResponse | null>;
  getPractice(filter: PracticeFilter, recent: string[], hard: boolean): Promise<PublicQuestion[]>;
  practiceCounts(): Promise<{ category: Category; difficulty: Difficulty }[]>;
  leaderboard(day: string): Promise<Leaderboard | null>;
  setUsername(name: string): Promise<{ ok: boolean; error?: string }>;
}

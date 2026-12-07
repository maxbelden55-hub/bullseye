export type Category =
  | "Everyday life"
  | "Food & drink"
  | "Sports"
  | "Geography"
  | "Animals"
  | "Science"
  | "Technology"
  | "Entertainment"
  | "Money & business"
  | "Human body"
  | "Landmarks"
  | "Population";

export type Difficulty = "easy" | "medium" | "hard";

/** Full question record, as stored in the question bank / database. */
export interface Question {
  id: string;
  question: string;
  answer: number;
  /** Unit shown after the number, e.g. "feet". */
  unit: string;
  /** Optional prefix such as "$". */
  prefix?: string;
  category: Category;
  difficulty: Difficulty;
  fact: string;
  source: { name: string; url: string };
  /** True when the accepted answer is an approximation or average. */
  approximate: boolean;
}

/** What the client is allowed to see before a guess is submitted. */
export type PublicQuestion = Omit<Question, "answer" | "fact" | "source" | "approximate"> & {
  /** Wide answer range shown to help estimate. Absent in hard mode. */
  rangeMin?: number;
  rangeMax?: number;
};

/** Revealed after a guess is locked in. */
export interface Reveal {
  id: string;
  answer: number;
  fact: string;
  source: { name: string; url: string };
  approximate: boolean;
}

export type Zone = "yellow" | "red" | "blue" | "black" | "white" | "miss";

export interface RoundResult {
  id: string;
  guess: number;
  answer: number;
  error: number; // percentage error
  points: number;
  exact: boolean;
  zone: Zone;
  reveal: Reveal;
  /** Seconds taken to answer. */
  seconds?: number;
  /** The clock ran out before the player threw. */
  timedOut?: boolean;
  /** Time ran out with nothing typed. */
  noGuess?: boolean;
  /** How everyone else guessed on this daily question (median of other players). */
  crowd?: { median: number; count: number };
}

export type Mode = "daily" | "practice";

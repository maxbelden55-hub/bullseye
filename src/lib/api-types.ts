import type { Category, Difficulty } from "./types";

export interface PracticeFilter {
  categories: Category[]; // empty = all
  difficulty: Difficulty | "any";
}

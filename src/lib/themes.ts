import type { Category } from "./types";

export interface Theme {
  name: string;
  categories: Category[];
  /** How many of the day's questions come from the theme. */
  count: number;
}

export interface ThemeWeek extends Theme {
  id: string;
  start: string; // YYYY-MM-DD, inclusive
  end: string; // YYYY-MM-DD, inclusive
}

/** Recurring weekly themes. Index = weekday (0 = Sunday). null = a fully mixed day. */
export const WEEKDAY_THEMES: (Theme | null)[] = [
  { name: "Science Sunday", categories: ["Science", "Human body"], count: 4 },
  null,
  { name: "Tech Tuesday", categories: ["Technology"], count: 4 },
  { name: "Wild Wednesday", categories: ["Animals"], count: 4 },
  { name: "Travel Thursday", categories: ["Geography", "Landmarks"], count: 4 },
  { name: "Food Friday", categories: ["Food & drink"], count: 4 },
  { name: "Sports Saturday", categories: ["Sports"], count: 4 },
];

export function themeFor(key: string, weekday: number, weeks: ThemeWeek[]): Theme | null {
  const week = weeks.find((w) => w.start <= key && key <= w.end);
  return week ?? WEEKDAY_THEMES[weekday] ?? null;
}

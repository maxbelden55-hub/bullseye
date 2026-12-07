/** Editor data shape and helpers. No question bank imports, so it's safe in the browser bundle. */
import { Scheduler } from "./schedule";
import type { ThemeWeek } from "./themes";
import type { Question } from "./types";

export interface Verification {
  at: string; // ISO date
  by?: string;
  note?: string;
}

export interface AdminData {
  /** Field changes to built-in questions, by id. */
  edits: Record<string, Partial<Question>>;
  /** Questions created in the editor. */
  added: Question[];
  /** Built-in or added questions taken out of rotation. */
  retired: string[];
  verified: Record<string, Verification>;
  /** Hand-picked question ids for specific dates (YYYY-MM-DD). */
  schedule: Record<string, string[]>;
  themeWeeks: ThemeWeek[];
}

export const emptyAdmin = (): AdminData => ({ edits: {}, added: [], retired: [], verified: {}, schedule: {}, themeWeeks: [] });

export interface AdminSnapshot {
  builtIn: Question[];
  data: AdminData;
  /** Days already frozen (played) that weren't pinned by an editor. */
  frozen: Record<string, string[]>;
}

/** Everything the editor screens need, derived from a snapshot. */
export function adminView(s: AdminSnapshot) {
  const { builtIn, data } = s;
  const builtInIds = new Set(builtIn.map((q) => q.id));
  const all = [...builtIn.map((q) => (data.edits[q.id] ? { ...q, ...data.edits[q.id] } : q)), ...data.added];
  const retired = new Set(data.retired);
  const bank = all.filter((q) => !retired.has(q.id));
  const scheduler = new Scheduler(bank, { ...s.frozen, ...data.schedule }, data.themeWeeks);
  return {
    all,
    bank,
    isBuiltIn: (id: string) => builtInIds.has(id),
    dailyIds: (index: number) => scheduler.dayIds(index),
    dailyTheme: (index: number) => scheduler.theme(index),
  };
}
export type AdminView = ReturnType<typeof adminView>;

/** Where the editor loads and saves: the server (deployed site) or this browser (preview). */
export interface AdminSource {
  /** "server" needs a password; "browser" saves to localStorage. */
  kind: "server" | "browser";
  isSignedIn(): boolean;
  signIn(password: string): Promise<void>;
  signOut(): void;
  load(): Promise<AdminSnapshot>;
  save(data: AdminData): Promise<void>;
}

/**
 * Question bank + editorial data. Today the editor's changes live in this browser's localStorage
 * and can be exported as JSON; the same shape maps onto database tables (questions, verifications,
 * schedule, theme_weeks) when a backend is added.
 */
import { QUESTIONS } from "@/data/questions";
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

const KEY = "bullseye:v1:admin";
const empty = (): AdminData => ({ edits: {}, added: [], retired: [], verified: {}, schedule: {}, themeWeeks: [] });

let cache: AdminData | null = null;
let bankCache: Question[] | null = null;
const listeners = new Set<() => void>();

export function loadAdmin(): AdminData {
  if (cache) return cache;
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
    cache = raw ? { ...empty(), ...JSON.parse(raw) } : empty();
  } catch {
    cache = empty();
  }
  return cache!;
}

export function saveAdmin(next: AdminData) {
  cache = next;
  bankCache = null;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

export function onAdminChange(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Every question including retired ones, with edits applied. */
export function allQuestions(): Question[] {
  const a = loadAdmin();
  return [...QUESTIONS.map((q) => (a.edits[q.id] ? { ...q, ...a.edits[q.id] } : q)), ...a.added];
}

/** Questions in active rotation. */
export function getBank(): Question[] {
  if (bankCache) return bankCache;
  const retired = new Set(loadAdmin().retired);
  bankCache = allQuestions().filter((q) => !retired.has(q.id));
  return bankCache;
}

export function isBuiltIn(id: string) {
  return QUESTIONS.some((q) => q.id === id);
}

export function exportAdmin(): string {
  return JSON.stringify(loadAdmin(), null, 2);
}

export function importAdmin(json: string): boolean {
  try {
    const v = JSON.parse(json);
    if (typeof v !== "object" || !v) return false;
    saveAdmin({ ...empty(), ...v });
    return true;
  } catch {
    return false;
  }
}

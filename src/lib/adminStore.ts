/**
 * Browser-only editor storage, used by the single-file preview (no server). Edits live in
 * localStorage. The deployed site saves to the database instead (see lib/admin/remote.ts).
 */
import { QUESTIONS } from "@/data/questions";
import { emptyAdmin as empty, type AdminData, type Verification } from "./adminData";
import type { Question } from "./types";

export type { AdminData, Verification };

const KEY = "bullseye:v1:admin";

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

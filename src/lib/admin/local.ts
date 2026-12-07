/** Editor storage for the browser-only preview build. */
import { QUESTIONS } from "@/data/questions";
import type { AdminSource } from "@/lib/adminData";
import { loadAdmin, saveAdmin } from "@/lib/adminStore";

export const adminSource: AdminSource = {
  kind: "browser",
  isSignedIn: () => true,
  signIn: async () => {},
  signOut: () => {},
  load: async () => ({ builtIn: QUESTIONS, data: structuredClone(loadAdmin()), frozen: {} }),
  save: async (data) => saveAdmin(data),
};

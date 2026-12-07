/** Editor storage for the deployed site: password sign-in, data saved in the database. */
import type { AdminSnapshot, AdminSource } from "@/lib/adminData";

const KEY = "bullseye:v1:admin-token";
const token = () => (typeof sessionStorage !== "undefined" ? sessionStorage.getItem(KEY) : null);

async function call<T>(path: string, init?: { method?: string; body?: unknown; auth?: boolean }): Promise<T> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  const t = token();
  if (init?.auth !== false && t) headers.authorization = `Bearer ${t}`;
  const res = await fetch(path, { method: init?.method ?? "GET", headers, cache: "no-store", body: init?.body === undefined ? undefined : JSON.stringify(init.body) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) sessionStorage.removeItem(KEY);
  if (!res.ok) throw new Error(data?.error ?? `Request failed (${res.status})`);
  return data as T;
}

export const adminSource: AdminSource = {
  kind: "server",
  isSignedIn: () => !!token(),
  async signIn(password) {
    const { token: t } = await call<{ token: string }>("/api/admin/login", { method: "POST", body: { password }, auth: false });
    sessionStorage.setItem(KEY, t);
  },
  signOut: () => sessionStorage.removeItem(KEY),
  load: () => call<AdminSnapshot>("/api/admin"),
  save: async (data) => {
    await call("/api/admin", { method: "POST", body: data });
  },
};

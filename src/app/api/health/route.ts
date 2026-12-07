import { connection } from "next/server";
import { db } from "@/server/db";
import { json } from "@/server/http";

/** Setup check: which settings are present and whether each table is reachable. Never returns secrets. */
export async function GET() {
  await connection();
  const env = {
    supabaseUrl: !!(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL),
    serverKey: !!(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY),
    serverKeyType: (() => {
      const k = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || "";
      return k.startsWith("sb_secret_") ? "secret" : k.startsWith("sb_publishable_") ? "publishable (wrong key)" : k.startsWith("eyJ") ? "legacy jwt" : k ? "unknown" : "missing";
    })(),
    adminPassword: !!process.env.ADMIN_PASSWORD,
  };
  const s = db();
  const tables: Record<string, string> = {};
  if (s) {
    for (const t of ["players", "questions", "daily_sets", "theme_weeks", "round_guesses", "plays"]) {
      const r = await s.from(t).select("*", { count: "exact", head: true });
      tables[t] = r.error ? `error: ${r.error.message || r.error.code || "unknown"}` : `ok (${r.count ?? 0} rows)`;
    }
  }
  return json({ env, tables });
}

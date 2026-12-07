import { connection } from "next/server";
import type { AdminData } from "@/lib/adminData";
import { adminConfigured, authorized, loadSnapshot, saveSnapshot } from "@/server/admin";
import { body, fail, handle, json } from "@/server/http";

export async function GET(req: Request) {
  await connection();
  return handle(async () => {
    const problem = adminConfigured();
    if (problem) return fail(problem, 503);
    if (!authorized(req)) return fail("Please sign in again.", 401);
    return json(await loadSnapshot());
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const problem = adminConfigured();
    if (problem) return fail(problem, 503);
    if (!authorized(req)) return fail("Please sign in again.", 401);
    const err = await saveSnapshot(await body<AdminData>(req));
    return err ? fail(err) : json({ ok: true });
  });
}

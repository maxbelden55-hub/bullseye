import { adminConfigured, checkPassword } from "@/server/admin";
import { body, fail, handle, json } from "@/server/http";

export async function POST(req: Request) {
  return handle(async () => {
    const problem = adminConfigured();
    if (problem) return fail(problem, 503);
    const { password } = await body<{ password: string }>(req);
    const token = typeof password === "string" ? checkPassword(password) : null;
    if (!token) {
      await new Promise((r) => setTimeout(r, 700));
      return fail("Wrong password.", 401);
    }
    return json({ token });
  });
}

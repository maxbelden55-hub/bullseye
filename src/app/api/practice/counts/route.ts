import { connection } from "next/server";
import { gameState, protectedIds } from "@/server/game";
import { handle, json } from "@/server/http";

/** Category and level of every practice question, so the setup screen can show pool sizes. */
export async function GET() {
  await connection();
  return handle(async () => {
    const [st, prot] = await Promise.all([gameState(), protectedIds()]);
    return json(st.bank.filter((q) => !prot.has(q.id)).map((q) => ({ category: q.category, difficulty: q.difficulty })));
  });
}

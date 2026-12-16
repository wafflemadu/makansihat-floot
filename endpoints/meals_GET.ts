import superjson from "superjson";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import type { OutputType } from "./meals_GET.schema";

// Only the signed-in person's own meals, newest first.
export async function handle(request: Request) {
  let userId: number;
  try {
    userId = (await getServerUserSession(request)).user.id;
  } catch {
    return new Response(superjson.stringify({ error: "Not signed in" }), { status: 401 });
  }
  try {
    const rows = await db
      .selectFrom("meals")
      .select(["id", "userEmail", "food", "portion", "mealType", "date", "result"])
      .where("userId", "=", userId)
      .orderBy("id", "desc")
      .execute();
    const out: OutputType = rows.map((r) => ({ ...r, id: String(r.id) }));
    return new Response(superjson.stringify(out));
  } catch (error) {
    return new Response(superjson.stringify({ error: error instanceof Error ? error.message : "Failed to load meals" }), { status: 500 });
  }
}

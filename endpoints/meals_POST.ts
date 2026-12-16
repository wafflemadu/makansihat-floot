import superjson from "superjson";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { schema, type OutputType } from "./meals_POST.schema";

// Saves one meal for the signed-in person.
export async function handle(request: Request) {
  let user: { id: number; email: string };
  try {
    user = (await getServerUserSession(request)).user;
  } catch {
    return new Response(superjson.stringify({ error: "Not signed in" }), { status: 401 });
  }
  try {
    const input = schema.parse(superjson.parse(await request.text()));
    const row = await db
      .insertInto("meals")
      .values({ userId: user.id, userEmail: user.email, ...input })
      .returning(["id", "userEmail", "food", "portion", "mealType", "date", "result"])
      .executeTakeFirstOrThrow();
    return new Response(superjson.stringify({ ...row, id: String(row.id) } satisfies OutputType), { status: 201 });
  } catch (error) {
    return new Response(superjson.stringify({ error: error instanceof Error ? error.message : "Could not save meal" }), { status: 400 });
  }
}

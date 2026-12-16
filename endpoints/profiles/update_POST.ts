import superjson from "superjson";
import { db } from "../../helpers/db";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, type OutputType } from "./update_POST.schema";

// Changes the signed-in person's own profile only.
export async function handle(request: Request) {
  let userId: number;
  try {
    userId = (await getServerUserSession(request)).user.id;
  } catch {
    return new Response(superjson.stringify({ error: "Not signed in" }), { status: 401 });
  }
  try {
    const { id, changes } = schema.parse(superjson.parse(await request.text()));
    if (Object.keys(changes).length === 0) return new Response(superjson.stringify({ error: "Nothing to change" }), { status: 400 });
    const row = await db
      .updateTable("profiles")
      .set(changes)
      .where("id", "=", Number(id))
      .where("userId", "=", userId)
      .returning(["id", "email", "name", "age", "highBloodPressure", "diabetes", "highCholesterol", "noneOrNotSure"])
      .executeTakeFirst();
    if (!row) return new Response(superjson.stringify({ error: "Profile not found" }), { status: 404 });
    return new Response(superjson.stringify({ ...row, id: String(row.id) } satisfies OutputType));
  } catch (error) {
    return new Response(superjson.stringify({ error: error instanceof Error ? error.message : "Could not update profile" }), { status: 400 });
  }
}

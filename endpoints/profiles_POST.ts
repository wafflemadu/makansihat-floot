import superjson from "superjson";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { schema, type OutputType } from "./profiles_POST.schema";

// Creates the signed-in person's health profile.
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
      .insertInto("profiles")
      .values({ userId: user.id, email: user.email, ...input })
      .returning(["id", "email", "name", "age", "highBloodPressure", "diabetes", "highCholesterol", "noneOrNotSure"])
      .executeTakeFirstOrThrow();
    return new Response(superjson.stringify({ ...row, id: String(row.id) } satisfies OutputType), { status: 201 });
  } catch (error) {
    return new Response(superjson.stringify({ error: error instanceof Error ? error.message : "Could not save profile" }), { status: 400 });
  }
}

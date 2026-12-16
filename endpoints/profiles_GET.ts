import superjson from "superjson";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import type { OutputType } from "./profiles_GET.schema";

// The signed-in person's health profile (latest one), as a list of 0 or 1.
export async function handle(request: Request) {
  let userId: number;
  try {
    userId = (await getServerUserSession(request)).user.id;
  } catch {
    return new Response(superjson.stringify({ error: "Not signed in" }), { status: 401 });
  }
  try {
    const rows = await db
      .selectFrom("profiles")
      .select(["id", "email", "name", "age", "highBloodPressure", "diabetes", "highCholesterol", "noneOrNotSure"])
      .where("userId", "=", userId)
      .orderBy("id", "desc")
      .limit(1)
      .execute();
    const out: OutputType = rows.map((r) => ({ ...r, id: String(r.id) }));
    return new Response(superjson.stringify(out));
  } catch (error) {
    return new Response(superjson.stringify({ error: error instanceof Error ? error.message : "Failed to load profile" }), { status: 500 });
  }
}

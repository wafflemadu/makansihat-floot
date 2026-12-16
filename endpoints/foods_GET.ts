import superjson from "superjson";
import { db } from "../helpers/db";
import type { OutputType } from "./foods_GET.schema";

// Foods are shared by everyone and only read by the app.
export async function handle(request: Request) {
  try {
    const rows = await db
      .selectFrom("foods")
      .select(["id", "name", "nameBm", "portion", "portionBm", "grams", "calories", "sodiumMg", "sugarG", "satFatG", "totalFatG", "carbsG", "betterFor", "description", "descriptionBm"])
      .orderBy("id", "asc")
      .execute();
    const out: OutputType = rows.map((r) => ({ ...r, id: String(r.id) }));
    return new Response(superjson.stringify(out));
  } catch (error) {
    return new Response(superjson.stringify({ error: error instanceof Error ? error.message : "Failed to load foods" }), { status: 500 });
  }
}

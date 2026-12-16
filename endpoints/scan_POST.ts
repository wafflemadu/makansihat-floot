import superjson from "superjson";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { scanFoodPhoto } from "../helpers/geminiScan";
import { schema, type OutputType } from "./scan_POST.schema";

// Real photo scan: signed-in users only (protects the Gemini free-tier quota).
// The photo is sent to Google Gemini once and is not stored by MakanSihat.
export async function handle(request: Request) {
  try {
    await getServerUserSession(request);
  } catch {
    return new Response(superjson.stringify({ error: "Not signed in" }), { status: 401 });
  }
  try {
    const input = schema.parse(superjson.parse(await request.text()));
    const foods = await db.selectFrom("foods").select(["id", "name", "nameBm"]).orderBy("id", "asc").execute();
    const result = await scanFoodPhoto(
      input.image,
      input.mimeType,
      foods.map((f) => ({ id: String(f.id), name: f.name, nameBm: f.nameBm })),
    );
    return new Response(superjson.stringify(result satisfies OutputType));
  } catch (error) {
    return new Response(superjson.stringify({ error: error instanceof Error ? error.message : "Scan failed" }), { status: 400 });
  }
}

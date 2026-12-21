import superjson from "superjson";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { readHealthReport } from "../helpers/geminiReport";
import { schema, type OutputType } from "./report_POST.schema";

// Real health report reading: signed-in users only (protects the Gemini free-tier quota).
// The report is sent to Google Gemini once and is not stored by MakanSihat.
export async function handle(request: Request) {
  try {
    await getServerUserSession(request);
  } catch {
    return new Response(superjson.stringify({ error: "Not signed in" }), { status: 401 });
  }
  try {
    const input = schema.parse(superjson.parse(await request.text()));
    const result = await readHealthReport(input.file, input.mimeType);
    return new Response(superjson.stringify(result satisfies OutputType));
  } catch (error) {
    return new Response(superjson.stringify({ error: error instanceof Error ? error.message : "Report failed" }), { status: 400 });
  }
}

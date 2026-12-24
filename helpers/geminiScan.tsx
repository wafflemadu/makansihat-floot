// Server-only: asks Google Gemini which of OUR foods a photo shows.
// The key is read from the GEMINI_API_KEY secret (in helpers/geminiCall); it is never sent to the browser or logged.
// Gemini only names the food. Every nutrient value still comes from our expert-checked foods table.

import { callGemini } from "./geminiCall";

export type ScanFood = { id: string; name: string; nameBm: string };
export type ScanMatch = { id: string; confidence: number };
export type ScanResult =
  | { ok: true; isFood: boolean; matches: ScanMatch[]; seen: string }
  | { ok: false; reason: "busy" | "error" };

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    isFood: { type: "BOOLEAN" },
    seen: { type: "STRING" },
    matches: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { id: { type: "STRING" }, confidence: { type: "NUMBER" } },
        required: ["id", "confidence"],
      },
    },
  },
  required: ["isFood", "seen", "matches"],
};

function prompt(foods: ScanFood[]) {
  const list = foods.map((f) => `${f.id}: ${f.name} (${f.nameBm})`).join("\n");
  return [
    "You identify Malaysian food in a photo for a meal-tracking app.",
    "Choose ONLY from this list (id: English name (Malay name)):",
    list,
    "",
    "Return JSON:",
    "- isFood: false if the photo shows no food or drink.",
    "- seen: a short English description of what is in the photo (max 8 words).",
    "- matches: up to 3 ids from the list, best first, each with confidence 0 to 1 that the photo shows that food.",
    "If the food is not in the list, return the closest ids with LOW confidence (below 0.4).",
    "Never invent ids that are not in the list.",
  ].join("\n");
}

export async function scanFoodPhoto(imageBase64: string, mimeType: string, foods: ScanFood[]): Promise<ScanResult> {
  const contents = [{ role: "user", parts: [{ text: prompt(foods) }, { inline_data: { mime_type: mimeType, data: imageBase64 } }] }];
  const body = JSON.stringify({ contents, generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: RESPONSE_SCHEMA } });
  // Retries and the backup model are handled in helpers/geminiCall.tsx (shared with the report reading).
  const call = await callGemini("scan", () => body, 15000);
  if (!call.ok) return { ok: false, reason: call.busy ? "busy" : "error" };
  try {
    const data = call.data;
    const text: string = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? "").join("") ?? "";
    const parsed = JSON.parse(text);
    const valid = new Set(foods.map((f) => f.id));
    const seenIds = new Set<string>();
    const matches: ScanMatch[] = (Array.isArray(parsed.matches) ? parsed.matches : [])
      .map((m: any) => ({ id: String(m.id).trim(), confidence: Math.max(0, Math.min(1, Number(m.confidence) || 0)) }))
      .filter((m: ScanMatch) => valid.has(m.id) && !seenIds.has(m.id) && seenIds.add(m.id))
      .sort((a: ScanMatch, b: ScanMatch) => b.confidence - a.confidence)
      .slice(0, 3);
    return { ok: true, isFood: parsed.isFood !== false, matches, seen: String(parsed.seen ?? "").slice(0, 80) };
  } catch (e) {
    console.error(`Gemini scan ${call.model} gave an unreadable answer`, e instanceof Error ? e.message : e);
    return { ok: false, reason: "error" };
  }
}

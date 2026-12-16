import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  // JPEG made in the browser (max 1024 px), base64 without the "data:" prefix.
  image: z.string().min(100).max(3_000_000),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]).default("image/jpeg"),
});
export type InputType = z.input<typeof schema>;
export type OutputType =
  | { ok: true; isFood: boolean; seen: string; matches: { id: string; confidence: number }[] }
  | { ok: false; reason: "busy" | "error" };

export const postScan = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/scan`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!result.ok) {
    const errorObject = superjson.parse<{ error: string }>(await result.text());
    throw new Error(errorObject.error);
  }
  return superjson.parse<OutputType>(await result.text());
};

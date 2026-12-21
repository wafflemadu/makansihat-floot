import { z } from "zod";
import superjson from "superjson";
import type { ReportResult } from "../helpers/geminiReport";

export const schema = z.object({
  // A photo made into JPEG in the browser (max 1600 px), or a PDF up to 3 MB; base64 without the "data:" prefix.
  file: z.string().min(100).max(4_200_000),
  mimeType: z.enum(["image/jpeg", "application/pdf"]),
});
export type InputType = z.input<typeof schema>;
export type OutputType = ReportResult;

export const postReport = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/report`, {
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

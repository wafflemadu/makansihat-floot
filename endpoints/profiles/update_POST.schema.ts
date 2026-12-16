import { z } from "zod";
import superjson from "superjson";
import type { ProfileRow } from "../profiles_GET.schema";

export const schema = z.object({
  id: z.string().regex(/^\d+$/),
  changes: z.object({
    name: z.string().min(1).max(100).optional(),
    age: z.number().min(0).max(130).optional(),
    highBloodPressure: z.boolean().optional(),
    diabetes: z.boolean().optional(),
    highCholesterol: z.boolean().optional(),
    noneOrNotSure: z.boolean().optional(),
  }),
});
export type InputType = z.infer<typeof schema>;
export type OutputType = ProfileRow;

export const postProfilesUpdate = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/profiles/update`, {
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

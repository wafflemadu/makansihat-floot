import { z } from "zod";
import superjson from "superjson";
import type { ProfileRow } from "./profiles_GET.schema";

export const schema = z.object({
  name: z.string().min(1).max(100),
  age: z.number().min(0).max(130),
  highBloodPressure: z.boolean(),
  diabetes: z.boolean(),
  highCholesterol: z.boolean(),
  noneOrNotSure: z.boolean(),
});
export type InputType = z.infer<typeof schema>;
export type OutputType = ProfileRow;

export const postProfiles = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/profiles`, {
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

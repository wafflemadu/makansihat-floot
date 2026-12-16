import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({});
export type InputType = z.infer<typeof schema>;

export type ProfileRow = {
  id: string;
  email: string;
  name: string;
  age: number;
  highBloodPressure: boolean;
  diabetes: boolean;
  highCholesterol: boolean;
  noneOrNotSure: boolean;
};
export type OutputType = ProfileRow[];

export const getProfiles = async (init?: RequestInit): Promise<OutputType> => {
  const result = await fetch(`/_api/profiles`, { method: "GET", ...init });
  if (!result.ok) {
    const errorObject = superjson.parse<{ error: string }>(await result.text());
    throw new Error(errorObject.error);
  }
  return superjson.parse<OutputType>(await result.text());
};

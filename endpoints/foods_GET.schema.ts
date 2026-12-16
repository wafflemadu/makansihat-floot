import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({});
export type InputType = z.infer<typeof schema>;

export type FoodRow = {
  id: string;
  name: string;
  nameBm: string;
  portion: string;
  portionBm: string | null;
  grams: number;
  calories: number;
  sodiumMg: number;
  sugarG: number | null; // null = no data in the expert-review sources
  satFatG: number | null;
  totalFatG: number;
  carbsG: number;
  betterFor: string[];
  description: string | null;
  descriptionBm: string | null;
};
export type OutputType = FoodRow[];

export const getFoods = async (init?: RequestInit): Promise<OutputType> => {
  const result = await fetch(`/_api/foods`, { method: "GET", ...init });
  if (!result.ok) {
    const errorObject = superjson.parse<{ error: string }>(await result.text());
    throw new Error(errorObject.error);
  }
  return superjson.parse<OutputType>(await result.text());
};

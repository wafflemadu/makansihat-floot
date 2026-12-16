import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({});
export type InputType = z.infer<typeof schema>;

export type MealRow = {
  id: string;
  userEmail: string;
  food: string;
  portion: number;
  mealType: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  date: string;
  result: "Good" | "Eat less" | "Avoid";
};
export type OutputType = MealRow[];

export const getMeals = async (init?: RequestInit): Promise<OutputType> => {
  const result = await fetch(`/_api/meals`, { method: "GET", ...init });
  if (!result.ok) {
    const errorObject = superjson.parse<{ error: string }>(await result.text());
    throw new Error(errorObject.error);
  }
  return superjson.parse<OutputType>(await result.text());
};

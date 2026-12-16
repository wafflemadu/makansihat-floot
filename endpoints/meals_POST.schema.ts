import { z } from "zod";
import superjson from "superjson";
import type { MealRow } from "./meals_GET.schema";

export const schema = z.object({
  food: z.string().min(1).max(200),
  portion: z.number().positive().max(20),
  mealType: z.enum(["Breakfast", "Lunch", "Dinner", "Snack"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  result: z.enum(["Good", "Eat less", "Avoid"]),
});
export type InputType = z.infer<typeof schema>;
export type OutputType = MealRow;

export const postMeals = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/meals`, {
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

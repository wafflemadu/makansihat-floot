// MakanSihat data: each hook reads or changes one table through the app's own endpoints.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getFoods, type FoodRow } from "../endpoints/foods_GET.schema";
import { getMeals, type MealRow } from "../endpoints/meals_GET.schema";
import { postMeals } from "../endpoints/meals_POST.schema";
import { getProfiles, type ProfileRow } from "../endpoints/profiles_GET.schema";
import { postProfiles } from "../endpoints/profiles_POST.schema";
import { postProfilesUpdate } from "../endpoints/profiles/update_POST.schema";
import { useAuth } from "./useAuth";

export type Food = FoodRow;
export type Meal = MealRow;
export type Profile = ProfileRow;

const FETCHERS = { foods: getFoods, meals: getMeals, profiles: getProfiles } as const;
type Table = keyof typeof FETCHERS;

function useTable<T>(table: Table) {
  return useQuery({ queryKey: [table], queryFn: () => FETCHERS[table]() as Promise<unknown> as Promise<T[]> });
}

/** True until the first answer for a table arrives (for loading states). */
export function useLoading(table: Table): boolean {
  return useTable(table).isPending;
}

export function useFoods(): Food[] {
  // Same order as the food list in the Figma design (food id 1, 2, 3 ...).
  const { data } = useTable<Food>("foods");
  return [...(data ?? [])].sort((a, b) => Number(a.id) - Number(b.id));
}

export function useMeals(): Meal[] {
  return useTable<Meal>("meals").data ?? [];
}
export function useCreateMeal(): (input: Omit<Meal, "id" | "userEmail"> & { userEmail?: string }) => Promise<Meal> {
  const client = useQueryClient();
  return async ({ food, portion, mealType, date, result }) => {
    const row = await postMeals({ food, portion, mealType, date, result });
    await client.invalidateQueries({ queryKey: ["meals"] });
    return row;
  };
}

export function useProfiles(): Profile[] {
  return useTable<Profile>("profiles").data ?? [];
}
export function useCreateProfile(): (input: Omit<Profile, "id" | "email"> & { email?: string }) => Promise<Profile> {
  const client = useQueryClient();
  return async ({ name, age, highBloodPressure, diabetes, highCholesterol, noneOrNotSure }) => {
    const row = await postProfiles({ name, age, highBloodPressure, diabetes, highCholesterol, noneOrNotSure });
    await client.invalidateQueries({ queryKey: ["profiles"] });
    return row;
  };
}
export function useUpdateProfile(): (id: string, changes: Partial<Omit<Profile, "id" | "email">>) => Promise<void> {
  const client = useQueryClient();
  return async (id, changes) => {
    await postProfilesUpdate({ id, changes });
    await client.invalidateQueries({ queryKey: ["profiles"] });
  };
}

/** The signed-in person's account (email and Google name). */
export function useMe(): { email: string; name: string } {
  const { authState } = useAuth();
  return authState.type === "authenticated" ? { email: authState.user.email, name: authState.user.displayName } : { email: "", name: "" };
}
export const msData = { useFoods, useMeals, useProfiles };

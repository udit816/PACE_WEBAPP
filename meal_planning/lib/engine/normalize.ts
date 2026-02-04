import { UserInput } from "../data/types";

export function normalizeInput(input: UserInput): UserInput {
  const trimmedIngredients = input.ingredients?.trim();

  return {
    ...input,
    weightKg: Number.isFinite(input.weightKg) ? input.weightKg : 70,
    workoutTime: input.workoutTime || "06:30",
    ingredients: trimmedIngredients?.length ? trimmedIngredients : undefined,
  };
}

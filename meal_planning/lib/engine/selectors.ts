import { allModules } from "../data/modules";
import { Module, Slot, UserInput } from "../data/types";
import { UsedCounts, violatesConstraints } from "./constraints";

function matchesDiet(module: Module, dietType: UserInput["dietType"]) {
  if (module.diet === "both") {
    return true;
  }
  return module.diet === dietType;
}

function matchesIngredients(module: Module, ingredients?: string) {
  if (!ingredients) return true;
  const tokens = ingredients
    .toLowerCase()
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean);
  if (!tokens.length) return true;
  return tokens.some((token) => module.id.includes(token) || module.name.toLowerCase().includes(token));
}

export function filterModulesBySlot(
  slot: Slot,
  profile: UserInput,
  usedCounts: UsedCounts
) {
  return allModules.filter((module) => {
    if (!module.allowedSlots.includes(slot)) return false;
    if (!matchesDiet(module, profile.dietType)) return false;
    if (module.seasons?.length) {
      if (!module.seasons.includes(profile.season)) return false;
    }
    if (violatesConstraints(module, slot, profile, usedCounts)) return false;
    return true;
  });
}

export function pickOne(
  modules: Module[],
  preferredIds?: string[],
  ingredients?: string,
  rng: () => number = Math.random
) {
  if (!modules.length) return undefined;
  const preferredSet = new Set(preferredIds ?? []);
  const preferred = modules.filter((module) => preferredSet.has(module.id));
  const ingredientMatches = modules.filter((module) => matchesIngredients(module, ingredients));
  const pool = preferred.length ? preferred : ingredientMatches.length ? ingredientMatches : modules;
  return pool[Math.floor(rng() * pool.length)];
}

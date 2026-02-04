import { autoImmuneConstraints } from "../data/constraints";
import { Module, Slot, UserInput } from "../data/types";

export type UsedCounts = Record<string, number>;

export function violatesConstraints(
  module: Module,
  slot: Slot,
  profile: UserInput,
  usedCounts: UsedCounts
) {
  if (module.constraints?.onlyPostWorkout && slot !== "POST_WORKOUT") {
    return true;
  }

  if (module.constraints?.maxPerDay) {
    const current = usedCounts[module.id] ?? 0;
    if (current >= module.constraints.maxPerDay) {
      return true;
    }
  }

  if (module.tags?.includes("legume")) {
    const current = usedCounts["legume"] ?? 0;
    if (current >= 1) {
      return true;
    }
  }

  if (module.tags?.includes("fruit")) {
    const current = usedCounts["fruit_unit"] ?? 0;
    if (current >= 3) {
      return true;
    }
  }

  if (module.tags?.includes("seed_mix")) {
    const current = usedCounts["seed_mix"] ?? 0;
    if (current >= 2) {
      return true;
    }
  }

  if (profile.sensitivities.includes("gluten_free")) {
    if (module.tags?.includes("gluten")) {
      return true;
    }
  }

  if (profile.sensitivities.includes("autoimmune")) {
    if (module.tags?.some((tag) => autoImmuneConstraints.avoidTags.includes(tag))) {
      return true;
    }
  }

  if (profile.ibsSafe) {
    if (module.tags?.includes("ibs_avoid")) {
      return true;
    }
  }

  if (profile.timePerMeal && module.prepMins) {
    if (module.prepMins > profile.timePerMeal) {
      return true;
    }
  }

  if (slot === "EARLY_DINNER" && module.type === "carb") {
    return true;
  }

  if (slot === "PRE_WORKOUT" && module.type === "veg") {
    return true;
  }

  if (slot === "PRE_WORKOUT" && module.type === "fat") {
    return true;
  }

  if (!profile.workout && module.id === "whey") {
    return true;
  }

  return false;
}

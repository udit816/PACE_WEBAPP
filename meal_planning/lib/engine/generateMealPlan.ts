import { Meal, Slot, UserInput } from "../data/types";
import { buildDailySkeleton, buildSlotTimes, isSlotAllowed } from "./skeleton";
import { calculateTargets } from "./targets";
import { filterModulesBySlot, pickOne } from "./selectors";
import { UsedCounts } from "./constraints";

export type GenerateOptions = {
  preferIds?: string[];
  lighter?: boolean;
  avoidProteinBySlot?: Partial<Record<Slot, string>>;
};

function addUsed(
  usedCounts: UsedCounts,
  id: string,
  tags?: string[],
  servingAmount?: number,
  slot?: Slot
) {
  usedCounts[id] = (usedCounts[id] ?? 0) + 1;
  if (tags?.includes("legume")) {
    usedCounts["legume"] = (usedCounts["legume"] ?? 0) + 1;
  }
  if (tags?.includes("fruit")) {
    usedCounts["fruit_unit"] = (usedCounts["fruit_unit"] ?? 0) + 1;
  }
  if (tags?.includes("seed_mix")) {
    usedCounts["seed_mix"] = (usedCounts["seed_mix"] ?? 0) + 1;
  }
  if (tags?.includes("veg_moderate")) {
    const grams = servingAmount ?? 150;
    usedCounts["veg_moderate_daily_g"] =
      (usedCounts["veg_moderate_daily_g"] ?? 0) + grams;
    if (slot) {
      const key = `veg_moderate_meal_${slot}`;
      usedCounts[key] = (usedCounts[key] ?? 0) + grams;
    }
  }
}

function chooseVeg(
  slot: Slot,
  allowed: ReturnType<typeof filterModulesBySlot>,
  rng: () => number,
  ibsSafe: boolean,
  usedCounts: UsedCounts
) {
  const vegs = allowed.filter((module) => {
    if (module.type !== "veg") return false;
    if (module.tags?.includes("veg_high")) return false;
    if (module.tags?.includes("veg_moderate")) {
      const grams = module.servingAmount ?? 150;
      const daily = usedCounts["veg_moderate_daily_g"] ?? 0;
      const mealKey = `veg_moderate_meal_${slot}`;
      const meal = usedCounts[mealKey] ?? 0;
      if (daily + grams > 250) return false;
      if (meal + grams > 150) return false;
    }
    return true;
  });
  if (!vegs.length) return [];
  const sorted = ibsSafe
    ? [...vegs].sort((a, b) => getDigestionScore(a) - getDigestionScore(b))
    : vegs;
  const pool = ibsSafe ? sorted.slice(0, Math.min(3, sorted.length)) : sorted;
  const first = pickOne(pool, undefined, undefined, rng);
  const second = rng() > 0.6 ? pickOne(pool, undefined, undefined, rng) : undefined;
  const unique = [first, second].filter(Boolean).filter((value, index, arr) => arr.indexOf(value) === index);
  return unique as typeof vegs;
}

function buildMealLabel(slot: Slot) {
  switch (slot) {
    case "PRE_WORKOUT":
      return "Pre-workout";
    case "POST_WORKOUT":
      return "Post-workout";
    case "MID_MEAL":
      return "Mid-meal";
    case "EARLY_DINNER":
      return "Early dinner";
    default:
      return slot.toLowerCase().replace("_", " ");
  }
}

function hashString(input: string) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRng(seed: number) {
  return function mulberry32() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type MacroTotals = {
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  calories: number;
};

function addNutrition(total: MacroTotals, item: Meal["items"][number]) {
  const raw = item.module.nutrition?.raw;
  if (!raw) return total;
  const multiplier = item.multiplier ?? 1;
  return {
    protein: total.protein + (raw.protein ?? 0) * multiplier,
    fat: total.fat + (raw.fat ?? 0) * multiplier,
    carbs: total.carbs + (raw.carbs ?? 0) * multiplier,
    fiber: total.fiber + (raw.fiber ?? 0) * multiplier,
    calories: total.calories + (raw.calories ?? 0) * multiplier,
  };
}

function getModuleProtein(module: Meal["items"][number]["module"]) {
  const base = module.nutrition?.raw?.protein ?? module.protein ?? 0;
  if (module.tags?.includes("plant_protein")) {
    return base * 0.85;
  }
  return base;
}

function getModuleCalories(module: Meal["items"][number]["module"]) {
  return module.nutrition?.raw?.calories ?? 0;
}

function getDigestionScore(module: Meal["items"][number]["module"]) {
  return module.digestionScore ?? 3;
}

function pickByScore(
  modules: Meal["items"][number]["module"][],
  scoreFn: (module: Meal["items"][number]["module"]) => number,
  rng: () => number
) {
  if (!modules.length) return undefined;
  const sorted = [...modules].sort((a, b) => scoreFn(a) - scoreFn(b));
  const top = sorted.slice(0, Math.min(3, sorted.length));
  return top[Math.floor(rng() * top.length)];
}

export function generateMealPlan(profile: UserInput, options: GenerateOptions = {}) {
  const seedInput = JSON.stringify({ profile, options });
  const rng = createRng(hashString(seedInput));
  const times = buildSlotTimes(profile);
  const skeleton = buildDailySkeleton(profile).filter((slot) =>
    isSlotAllowed(slot, times, profile)
  );
  const computedTargets = calculateTargets(profile);
  const baseProteinTarget = profile.proteinTarget ?? computedTargets.dailyProteinTarget;
  const shouldReduceProtein =
    profile.calorieTarget !== undefined &&
    profile.calorieTarget > 0 &&
    profile.calorieTarget < profile.weightKg * 20;
  const adjustedProteinTarget = shouldReduceProtein ? baseProteinTarget * 0.95 : baseProteinTarget;
  const targets = {
    dailyProteinTarget: Math.round(adjustedProteinTarget),
    dailyCalorieTarget: profile.calorieTarget ?? 0,
  };
  const usedCounts: UsedCounts = {};
  const meals: Meal[] = [];

  const runningTotals: MacroTotals = {
    protein: 0,
    fat: 0,
    carbs: 0,
    fiber: 0,
    calories: 0,
  };

  const basePlanCalories = 2100;
  const calorieDelta = targets.dailyCalorieTarget
    ? targets.dailyCalorieTarget - basePlanCalories
    : 0;
  const deltaSteps = calorieDelta / 300;
  const carbFactor =
    calorieDelta < 0 ? 1 + deltaSteps * 0.6 : calorieDelta > 0 ? 1 + deltaSteps * 0.7 : 1;
  const fatFactor =
    calorieDelta < 0 ? 1 + deltaSteps * 0.4 : calorieDelta > 0 ? 1 + deltaSteps * 0.3 : 1;
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
  const scaledCarbFactor = clamp(carbFactor, 0.5, 1.6);
  const scaledFatFactor = clamp(fatFactor, 0.5, 1.6);

  const lateWorkout = profile.workout && profile.workoutTime >= "18:00";

  const proteinSlots = skeleton.filter((slot) =>
    ["BREAKFAST", "LUNCH", "EARLY_DINNER", "POST_WORKOUT"].includes(slot)
  );
  const proteinSlotTarget = targets.dailyProteinTarget / Math.max(1, proteinSlots.length);
  const calorieSlots = skeleton.filter((slot) =>
    ["BREAKFAST", "LUNCH", "EARLY_DINNER", "POST_WORKOUT", "MID_MEAL"].includes(slot)
  );
  const calorieSlotTarget =
    targets.dailyCalorieTarget > 0
      ? targets.dailyCalorieTarget / Math.max(1, calorieSlots.length)
      : 0;

  skeleton.forEach((slot) => {
    let allowed = filterModulesBySlot(slot, profile, usedCounts);
    if (lateWorkout) {
      allowed = allowed.filter(
        (module) => module.id !== "nuts" && !module.tags?.includes("seed_mix")
      );
    }
    const items: Meal["items"] = [];

    const avoidProtein = options.avoidProteinBySlot?.[slot];
    const slotPreferred = options.preferIds;
    const proteinAllowed = allowed.filter((module) => module.type === "protein");
    const proteinPool = avoidProtein
      ? proteinAllowed.filter((module) => module.id !== avoidProtein)
      : proteinAllowed;

    if (["BREAKFAST", "LUNCH", "EARLY_DINNER"].includes(slot)) {
      if (lateWorkout && slot === "EARLY_DINNER") {
        // Move dinner protein to post-workout on late training days.
      } else {
      const remainingProtein = Math.max(0, targets.dailyProteinTarget - runningTotals.protein);
      const remainingCalories = Math.max(
        0,
        targets.dailyCalorieTarget - runningTotals.calories
      );
      const perSlotNeed = Math.max(
        proteinSlotTarget,
        remainingProtein / Math.max(1, proteinSlots.length)
      );
      const calorieNeed =
        targets.dailyCalorieTarget > 0
          ? Math.max(calorieSlotTarget, remainingCalories / Math.max(1, calorieSlots.length))
          : 0;
      const proteinFiltered = proteinPool.filter((module) => {
        if (slotPreferred?.length) {
          return slotPreferred.includes(module.id);
        }
        return true;
      });
      const pool = proteinFiltered.length ? proteinFiltered : proteinPool;
      const protein = pickByScore(
        pool,
        (module) => {
          const effectiveProtein = getModuleProtein(module);
          let proteinScore = Math.abs(perSlotNeed - effectiveProtein);
          if (effectiveProtein > 40) {
            proteinScore += 12;
          }
          if (effectiveProtein < 20) {
            proteinScore += 8;
          }
          if (!targets.dailyCalorieTarget) return proteinScore;
          const calorieScore = Math.abs(calorieNeed - getModuleCalories(module)) / 100;
          const digestionScore = profile.ibsSafe ? getDigestionScore(module) * 0.6 : 0;
          const preferBonus = profile.ibsSafe && module.tags?.includes("ibs_prefer") ? -2 : 0;
          return proteinScore + calorieScore + digestionScore + preferBonus;
        },
        rng
      );
      if (protein) {
        items.push({ module: protein });
        addUsed(usedCounts, protein.id, protein.tags, protein.servingAmount, slot);
      }
      }
    }

    if (slot === "POST_WORKOUT") {
      const whey = proteinAllowed.find((module) => module.id === "whey_protein");
      if (whey) {
        items.push({ module: whey });
        addUsed(usedCounts, whey.id, whey.tags, whey.servingAmount, slot);
      }
      if (lateWorkout) {
        const extraProtein = pickByScore(
          proteinPool,
          (module) => Math.abs(perSlotNeed - getModuleProtein(module)),
          rng
        );
        if (extraProtein) {
          items.push({ module: extraProtein });
          addUsed(usedCounts, extraProtein.id, extraProtein.tags, extraProtein.servingAmount, slot);
        }
      }
    }

    if (slot === "PRE_WORKOUT") {
      const carbs = allowed.filter((module) => module.type === "carb");
      const carb = pickOne(carbs, slotPreferred, profile.ingredients, rng);
      if (carb) {
        const multiplier = carb.scalingClass === "scalable_carb" ? scaledCarbFactor : 1;
        items.push({ module: carb, multiplier });
        addUsed(usedCounts, carb.id, carb.tags, carb.servingAmount, slot);
      }
    }

    if (slot === "MID_MEAL") {
      const carbs = allowed.filter((module) => module.type === "carb");
      const fats = allowed.filter((module) => module.type === "fat");
      const carb = pickOne(carbs, slotPreferred, profile.ingredients, rng);
      const fat = pickOne(fats, undefined, undefined, rng);
      if (carb) {
        const multiplier = carb.scalingClass === "scalable_carb" ? scaledCarbFactor : 1;
        items.push({ module: carb, multiplier });
        addUsed(usedCounts, carb.id, carb.tags, carb.servingAmount, slot);
      }
      if (fat) {
        const multiplier = fat.scalingClass === "scalable_fat" ? scaledFatFactor : 1;
        items.push({ module: fat, multiplier });
        addUsed(usedCounts, fat.id, fat.tags, fat.servingAmount, slot);
      }
    }

    if (slot !== "PRE_WORKOUT" && slot !== "MID_MEAL") {
      const vegs = chooseVeg(slot, allowed, rng, profile.ibsSafe, usedCounts);
      vegs.forEach((veg) => {
        items.push({ module: veg });
        addUsed(usedCounts, veg.id, veg.tags, veg.servingAmount, slot);
      });
    }

    if (slot === "LUNCH" && !options.lighter) {
      const carbs = allowed.filter((module) => module.type === "carb");
      const carb = pickOne(carbs, slotPreferred, profile.ingredients, rng);
      if (carb) {
        const multiplier = carb.scalingClass === "scalable_carb" ? scaledCarbFactor : 1;
        items.push({ module: carb, multiplier });
        addUsed(usedCounts, carb.id, carb.tags, carb.servingAmount, slot);
      }
    }

    if (slot === "POST_WORKOUT" && !options.lighter) {
      const carbs = allowed.filter((module) => module.type === "carb");
      const carb = pickOne(carbs, slotPreferred, profile.ingredients, rng);
      if (carb) {
        const multiplier = carb.scalingClass === "scalable_carb" ? scaledCarbFactor : 1;
        items.push({ module: carb, multiplier });
        addUsed(usedCounts, carb.id, carb.tags, carb.servingAmount, slot);
      }
    }

    if (!options.lighter && slot !== "MID_MEAL") {
      const fats = allowed.filter((module) => module.type === "fat");
      const fat = pickOne(fats, undefined, undefined, rng);
      if (fat) {
        let multiplier = fat.scalingClass === "scalable_fat" ? scaledFatFactor : 1;
        if (lateWorkout && slot === "EARLY_DINNER") {
          multiplier *= 0.5;
        }
        items.push({ module: fat, multiplier });
        addUsed(usedCounts, fat.id, fat.tags, fat.servingAmount, slot);
      }
    }

    const prepNotes = Array.from(new Set(items.map((item) => item.module.prep))).filter(Boolean);
    let nutritionTotals: MacroTotals = {
      protein: 0,
      fat: 0,
      carbs: 0,
      fiber: 0,
      calories: 0,
    };

    items.forEach((item) => {
      nutritionTotals = addNutrition(nutritionTotals, item);
    });

    runningTotals.protein += nutritionTotals.protein;
    runningTotals.fat += nutritionTotals.fat;
    runningTotals.carbs += nutritionTotals.carbs;
    runningTotals.fiber += nutritionTotals.fiber;
    runningTotals.calories += nutritionTotals.calories;

    meals.push({
      slot,
      time: times[slot],
      label: buildMealLabel(slot),
      items,
      prepNotes,
      nutrition: nutritionTotals,
    });
  });

  return {
    targets,
    meals,
    totals: runningTotals,
  };
}

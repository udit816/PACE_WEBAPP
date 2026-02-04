import db from "../../comprehensive_nutrition_database.json";
import { Module } from "./types";

type RawItem = {
  id: string;
  name: string;
  type: string;
  diet: string;
  category?: string;
  nutrition?: {
    raw?: {
      quantity?: string;
      protein?: number;
      fat?: number;
      carbs?: number;
      fiber?: number;
      calories?: number;
      calcium?: number;
    };
    cooked?: {
      quantity?: string;
      protein?: number;
      fat?: number;
      carbs?: number;
      fiber?: number;
      calories?: number;
      calcium?: number;
    };
  };
  servingSize?: string;
  allowedSlots: Module["allowedSlots"];
  prep: string;
  prepMins?: number;
  tags?: string[];
  constraints?: {
    maxPerDay?: number;
    postWorkoutOnly?: boolean;
  };
};

type Database = {
  proteinItems: RawItem[];
  nonVegProteinItems: RawItem[];
  vegetableItems: RawItem[];
};

const database = db as Database;

const excludedProteinIds = new Set<string>(["paneer"]);

const overrides: Record<string, Partial<Module>> = {
  paneer_low_fat: {
    name: "Paneer (Low-Fat)",
    rawQty: "100 g",
    allowedSlots: ["LUNCH", "EARLY_DINNER"],
    digestionScore: 2,
    nutrition: {
      raw: {
        quantity: "100 g",
        protein: 18,
        fat: 6,
        carbs: 3,
        fiber: 0,
        calories: 150,
        calcium: 0,
      },
    },
    tags: ["dairy", "high_protein", "low_fat"],
  },
  tofu: {
    name: "Tofu (Firm)",
    rawQty: "150 g",
    allowedSlots: ["LUNCH", "EARLY_DINNER"],
    digestionScore: 1,
    nutrition: {
      raw: {
        quantity: "150 g",
        protein: 18,
        fat: 7,
        carbs: 3,
        fiber: 2,
        calories: 145,
        calcium: 0,
      },
    },
    tags: ["soy", "high_protein", "plant_protein", "ibs_prefer"],
  },
  soya_chunks: {
    name: "Soy Chunks",
    rawQty: "40 g raw",
    cookedQty: "100-120 g cooked",
    allowedSlots: ["LUNCH"],
    digestionScore: 4,
    nutrition: {
      raw: {
        quantity: "40 g raw",
        protein: 21,
        fat: 0.5,
        carbs: 13,
        fiber: 5,
        calories: 140,
        calcium: 0,
      },
    },
    tags: ["soy", "high_protein", "plant_protein", "ibs_avoid"],
    constraints: { maxPerDay: 1 },
  },
  whey_protein: {
    name: "Whey Protein",
    rawQty: "30 g",
    allowedSlots: ["POST_WORKOUT"],
    digestionScore: 1,
    nutrition: {
      raw: {
        quantity: "30 g",
        protein: 23,
        fat: 1.5,
        carbs: 3,
        fiber: 0,
        calories: 120,
        calcium: 0,
      },
    },
    constraints: { maxPerDay: 1, onlyPostWorkout: true },
    prep: "Mix with water only",
  },
  chickpeas: {
    digestionScore: 3,
    tags: ["legume", "ibs_avoid"],
  },
  rajma_red: {
    digestionScore: 4,
    tags: ["legume", "ibs_avoid"],
  },
  moong_dal_whole: {
    digestionScore: 2,
  },
  moong_dal_split: {
    digestionScore: 2,
  },
  greek_yogurt: {
    digestionScore: 1,
    tags: ["dairy", "ibs_prefer"],
  },
  spinach: {
    digestionScore: 1,
    tags: ["greens", "ibs_prefer", "veg_low"],
    servingAmount: 200,
    servingUnit: "g",
  },
  broccoli: {
    digestionScore: 3,
    tags: ["cruciferous", "veg_low"],
    servingAmount: 200,
    servingUnit: "g",
  },
  cauliflower: {
    digestionScore: 3,
    tags: ["cruciferous", "veg_low"],
    servingAmount: 250,
    servingUnit: "g",
  },
  carrot: {
    digestionScore: 2,
    tags: ["veg_moderate"],
    servingAmount: 150,
    servingUnit: "g",
  },
};

function mapDiet(diet: string): Module["diet"] {
  if (diet === "vegetarian") return "veg";
  if (diet === "nonvegetarian") return "nonveg";
  return "both";
}

function mapProteinItem(item: RawItem): Module {
  const mapped: Module = {
    id: item.id,
    name: item.name,
    type: "protein",
    diet: mapDiet(item.diet),
    allowedSlots: item.allowedSlots,
    rawQty: item.servingSize || item.nutrition?.raw?.quantity,
    cookedQty: item.nutrition?.cooked?.quantity,
    protein: item.nutrition?.raw?.protein,
    nutrition: item.nutrition,
    prep: item.prep,
    prepMins: item.prepMins,
    tags: item.tags,
    constraints: {
      maxPerDay: item.constraints?.maxPerDay,
      onlyPostWorkout: item.constraints?.postWorkoutOnly,
    },
  };
  const override = overrides[item.id];
  if (!override) return mapped;
  const mergedTags = override.tags
    ? Array.from(new Set([...(mapped.tags ?? []), ...override.tags]))
    : mapped.tags;
  return { ...mapped, ...override, tags: mergedTags };
}

function mapVegItem(item: RawItem): Module {
  const mapped: Module = {
    id: item.id,
    name: item.name,
    type: "veg",
    diet: "both",
    allowedSlots: item.allowedSlots,
    qty: item.servingSize || item.nutrition?.raw?.quantity,
    nutrition: item.nutrition,
    prep: item.prep,
    prepMins: item.prepMins,
    tags: item.tags,
  };
  const override = overrides[item.id];
  if (!override) return mapped;
  const mergedTags = override.tags
    ? Array.from(new Set([...(mapped.tags ?? []), ...override.tags]))
    : mapped.tags;
  return { ...mapped, ...override, tags: mergedTags };
}

export const proteinModules: Module[] = [
  ...database.proteinItems
    .filter((item) => !excludedProteinIds.has(item.id))
    .map(mapProteinItem),
  ...database.nonVegProteinItems
    .filter((item) => !excludedProteinIds.has(item.id))
    .map(mapProteinItem),
  {
    id: "plant_protein_blend",
    name: "Plant Protein Blend (Pea + Rice)",
    type: "protein",
    diet: "veg",
    rawQty: "35 g",
    allowedSlots: ["POST_WORKOUT"],
    prep: "Mix with water only",
    prepMins: 2,
    digestionScore: 2,
    tags: ["plant_protein", "ibs_prefer"],
    nutrition: {
      raw: {
        quantity: "35 g",
        protein: 21,
        fat: 2.5,
        carbs: 6,
        fiber: 3,
        calories: 140,
        calcium: 0,
      },
    },
    constraints: { maxPerDay: 1, onlyPostWorkout: true },
  },
];

export const vegModules: Module[] = database.vegetableItems.map(mapVegItem);
export const extraVegModules: Module[] = [
  {
    id: "zucchini",
    name: "Zucchini",
    type: "veg",
    diet: "both",
    allowedSlots: ["BREAKFAST", "LUNCH", "EARLY_DINNER"],
    qty: "200 g",
    servingAmount: 200,
    servingUnit: "g",
    prep: "Quick saute with minimal oil",
    prepMins: 7,
    digestionScore: 1,
    tags: ["veg_low", "ibs_prefer"],
    nutrition: {
      raw: { quantity: "200 g", protein: 2.4, carbs: 6, fat: 0.6, fiber: 2.2, calories: 34 },
    },
  },
  {
    id: "lauki",
    name: "Bottle Gourd (Lauki)",
    type: "veg",
    diet: "both",
    allowedSlots: ["BREAKFAST", "LUNCH", "EARLY_DINNER"],
    qty: "250 g",
    servingAmount: 250,
    servingUnit: "g",
    prep: "Steam or saute lightly",
    prepMins: 8,
    digestionScore: 1,
    tags: ["veg_low", "ibs_prefer"],
    nutrition: {
      raw: { quantity: "250 g", protein: 1.5, carbs: 7, fat: 0.2, fiber: 2, calories: 35 },
    },
  },
  {
    id: "ridge_gourd",
    name: "Ridge Gourd (Turai)",
    type: "veg",
    diet: "both",
    allowedSlots: ["BREAKFAST", "LUNCH", "EARLY_DINNER"],
    qty: "200 g",
    servingAmount: 200,
    servingUnit: "g",
    prep: "Light saute with cumin",
    prepMins: 8,
    digestionScore: 1,
    tags: ["veg_low", "ibs_prefer"],
    nutrition: {
      raw: { quantity: "200 g", protein: 1.4, carbs: 6, fat: 0.4, fiber: 2.5, calories: 30 },
    },
  },
  {
    id: "cucumber",
    name: "Cucumber",
    type: "veg",
    diet: "both",
    allowedSlots: ["BREAKFAST", "MID_MEAL", "LUNCH"],
    qty: "200 g",
    servingAmount: 200,
    servingUnit: "g",
    prep: "Raw slices with salt and lemon",
    prepMins: 2,
    digestionScore: 1,
    tags: ["veg_low", "ibs_prefer"],
    nutrition: {
      raw: { quantity: "200 g", protein: 1.3, carbs: 7, fat: 0.2, fiber: 1, calories: 30 },
    },
  },
  {
    id: "mushroom",
    name: "Mushroom",
    type: "veg",
    diet: "both",
    allowedSlots: ["BREAKFAST", "LUNCH", "EARLY_DINNER"],
    qty: "150 g",
    servingAmount: 150,
    servingUnit: "g",
    prep: "Dry saute, no oil",
    prepMins: 7,
    digestionScore: 2,
    tags: ["veg_low", "ibs_prefer"],
    nutrition: {
      raw: { quantity: "150 g", protein: 4.5, carbs: 5, fat: 0.6, fiber: 1.5, calories: 33 },
    },
  },
  {
    id: "lettuce",
    name: "Lettuce",
    type: "veg",
    diet: "both",
    allowedSlots: ["MID_MEAL", "LUNCH"],
    qty: "150 g",
    servingAmount: 150,
    servingUnit: "g",
    prep: "Raw salad, no heavy dressing",
    prepMins: 2,
    digestionScore: 1,
    tags: ["veg_low", "ibs_prefer"],
    nutrition: {
      raw: { quantity: "150 g", protein: 2.1, carbs: 4, fat: 0.3, fiber: 2.1, calories: 23 },
    },
  },
];

export const carbModules: Module[] = [
  {
    id: "roti",
    name: "Roti",
    type: "carb",
    diet: "both",
    qty: "1 unit (30 g raw atta)",
    allowedSlots: ["LUNCH"],
    prep: "Dry roast with minimal ghee",
    prepMins: 10,
    tags: ["gluten"],
    scalingClass: "scalable_carb",
    servingAmount: 30,
    servingUnit: "g raw atta",
    nutrition: {
      raw: { quantity: "30 g atta", protein: 3.6, carbs: 21, fat: 0.5, fiber: 3, calories: 105 },
    },
  },
  {
    id: "rice_white",
    name: "Rice (White)",
    type: "carb",
    diet: "both",
    qty: "90-100 g cooked (30 g raw)",
    allowedSlots: ["POST_WORKOUT", "LUNCH"],
    prep: "Cooked and cooled, reheat lightly",
    prepMins: 5,
    scalingClass: "scalable_carb",
    servingAmount: 30,
    servingUnit: "g raw",
    nutrition: {
      raw: { quantity: "30 g raw", protein: 2.5, carbs: 23, fat: 0.3, fiber: 0, calories: 105 },
    },
  },
  {
    id: "rice_brown",
    name: "Rice (Brown)",
    type: "carb",
    diet: "both",
    qty: "85-95 g cooked (30 g raw)",
    allowedSlots: ["POST_WORKOUT", "LUNCH"],
    prep: "Cooked and cooled, reheat lightly",
    prepMins: 5,
    scalingClass: "scalable_carb",
    servingAmount: 30,
    servingUnit: "g raw",
    nutrition: {
      raw: { quantity: "30 g raw", protein: 2.7, carbs: 22, fat: 0.4, fiber: 2, calories: 110 },
    },
  },
  {
    id: "apple",
    name: "Apple",
    type: "carb",
    diet: "both",
    qty: "1 medium (150 g raw, ~100 g edible)",
    allowedSlots: ["PRE_WORKOUT", "MID_MEAL", "POST_WORKOUT"],
    prep: "Whole fruit, no juices",
    prepMins: 1,
    tags: ["fruit", "tier_1"],
    seasons: ["winter", "summer", "monsoon"],
    nutrition: {
      raw: { quantity: "100 g edible", protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4, calories: 52 },
    },
  },
  {
    id: "papaya",
    name: "Papaya",
    type: "carb",
    diet: "both",
    qty: "120 g cubes",
    allowedSlots: ["PRE_WORKOUT", "MID_MEAL", "POST_WORKOUT"],
    prep: "Whole fruit, no juices",
    prepMins: 1,
    tags: ["fruit", "tier_1"],
    seasons: ["summer", "monsoon"],
    nutrition: {
      raw: { quantity: "120 g", protein: 0.5, carbs: 13.2, fat: 0.3, fiber: 2, calories: 52 },
    },
  },
  {
    id: "guava",
    name: "Guava",
    type: "carb",
    diet: "both",
    qty: "1 small (100 g)",
    allowedSlots: ["PRE_WORKOUT", "MID_MEAL", "POST_WORKOUT"],
    prep: "Whole fruit, no juices",
    prepMins: 1,
    tags: ["fruit", "tier_1"],
    seasons: ["winter"],
    nutrition: {
      raw: { quantity: "100 g", protein: 2.6, carbs: 14, fat: 1, fiber: 5.4, calories: 68 },
    },
  },
  {
    id: "banana",
    name: "Banana",
    type: "carb",
    diet: "both",
    qty: "1/2 medium (60 g)",
    allowedSlots: ["PRE_WORKOUT", "POST_WORKOUT"],
    prep: "Whole fruit, no juices",
    prepMins: 1,
    tags: ["fruit", "tier_2"],
    seasons: ["summer", "monsoon"],
    nutrition: {
      raw: { quantity: "60 g", protein: 0.7, carbs: 13.8, fat: 0.2, fiber: 1.6, calories: 54 },
    },
  },
  {
    id: "orange",
    name: "Orange",
    type: "carb",
    diet: "both",
    qty: "1 small (120 g)",
    allowedSlots: ["PRE_WORKOUT", "MID_MEAL", "POST_WORKOUT"],
    prep: "Whole fruit, no juices",
    prepMins: 1,
    tags: ["fruit", "tier_2"],
    seasons: ["winter"],
    nutrition: {
      raw: { quantity: "120 g", protein: 1.1, carbs: 14.4, fat: 0.2, fiber: 2.9, calories: 56 },
    },
  },
  {
    id: "berries",
    name: "Mixed Berries",
    type: "carb",
    diet: "both",
    qty: "150 g",
    allowedSlots: ["MID_MEAL", "POST_WORKOUT"],
    prep: "Whole fruit, no juices",
    prepMins: 1,
    tags: ["fruit", "tier_1"],
    seasons: ["winter", "summer"],
    nutrition: {
      raw: { quantity: "150 g", protein: 1.5, carbs: 18, fat: 0.6, fiber: 6, calories: 85 },
    },
  },
];

export const fatModules: Module[] = [
  {
    id: "ghee",
    name: "Ghee",
    type: "fat",
    diet: "both",
    qty: "0.5 tsp",
    allowedSlots: ["LUNCH", "EARLY_DINNER"],
    prep: "Add after cooking",
    prepMins: 0,
    constraints: { maxPerDay: 3 },
    scalingClass: "scalable_fat",
    servingAmount: 0.5,
    servingUnit: "tsp",
    nutrition: {
      raw: { quantity: "0.5 tsp", protein: 0, carbs: 0, fat: 2.3, fiber: 0, calories: 21 },
    },
  },
  {
    id: "nuts",
    name: "Mixed Nuts (Almond 8g, Walnut 4g, Pistachio 3g)",
    type: "fat",
    diet: "both",
    qty: "15 g total",
    allowedSlots: ["MID_MEAL"],
    prep: "Raw or lightly roasted",
    prepMins: 0,
    constraints: { maxPerDay: 1 },
    scalingClass: "scalable_fat",
    servingAmount: 15,
    servingUnit: "g",
    nutrition: {
      raw: { quantity: "15 g", protein: 3.5, carbs: 3.8, fat: 8.5, fiber: 2, calories: 95 },
    },
  },
  {
    id: "seeds_standard_mix",
    name: "Seed Mix (pumpkin 4g, flax 3g, chia 2g, sesame 1g)",
    type: "fat",
    diet: "both",
    qty: "10 g total",
    allowedSlots: ["BREAKFAST", "MID_MEAL"],
    prep: "Prefer raw or lightly dry-roasted. Grind flax only. No oil",
    prepMins: 1,
    digestionScore: 1,
    tags: ["seed_mix"],
    constraints: { maxPerDay: 2 },
    nutrition: {
      raw: { quantity: "10 g", protein: 2.6, carbs: 2.4, fat: 4.8, fiber: 3.4, calories: 55 },
    },
  },
];

export const allModules: Module[] = [
  ...proteinModules,
  ...vegModules,
  ...extraVegModules,
  ...carbModules,
  ...fatModules,
];

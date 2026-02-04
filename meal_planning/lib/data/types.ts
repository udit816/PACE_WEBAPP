export type DietType = "veg" | "nonveg";
export type Goal = "fat_loss" | "recomp" | "gain";
export type Slot =
  | "PRE_WORKOUT"
  | "POST_WORKOUT"
  | "BREAKFAST"
  | "MID_MEAL"
  | "LUNCH"
  | "EARLY_DINNER";

export type Sensitivity = "autoimmune" | "gluten_free" | "digestion";

export type ModuleType = "protein" | "veg" | "carb" | "fat";

export type Module = {
  id: string;
  name: string;
  type: ModuleType;
  diet: DietType | "both";
  allowedSlots: Slot[];
  scalingClass?: "fixed" | "scalable_carb" | "scalable_fat";
  servingAmount?: number;
  servingUnit?: string;
  digestionScore?: number;
  seasons?: ("summer" | "monsoon" | "winter")[];
  rawQty?: string;
  cookedQty?: string;
  qty?: string;
  protein?: number;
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
  prep: string;
  prepMins?: number;
  tags?: string[];
  constraints?: {
    maxPerDay?: number;
    onlyPostWorkout?: boolean;
  };
};

export type UserInput = {
  weightKg: number;
  goal: Goal;
  dietType: DietType;
  workout: boolean;
  workoutTime: string;
  proteinTarget?: number;
  calorieTarget?: number;
  season: "summer" | "monsoon" | "winter";
  ibsSafe: boolean;
  fastingWindow?: {
    start: string;
    end: string;
  };
  sensitivities: Sensitivity[];
  timePerMeal: 5 | 10 | 20;
  ingredients?: string;
};

export type MealItem = {
  module: Module;
  note?: string;
  multiplier?: number;
};

export type Meal = {
  slot: Slot;
  time: string;
  label: string;
  items: MealItem[];
  prepNotes: string[];
  nutrition: {
    protein: number;
    fat: number;
    carbs: number;
    fiber: number;
    calories: number;
  };
};

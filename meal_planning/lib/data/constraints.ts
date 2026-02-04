export const proteinConstraints = {
  paneer: { maxPerDay: 1 },
  legumes: { maxPerDay: 1 },
  whey: { onlyPostWorkout: true },
};

export const timeConstraints = {
  fasting: {
    allowedItems: ["water", "electrolytes"],
  },
};

export const autoImmuneConstraints = {
  avoidTags: ["ultra_processed", "high_sugar", "excess_fat"],
  limits: {
    oilPerMeal: "0.5 tsp",
  },
};

export const slotRules = {
  PRE_WORKOUT: { noFiber: true },
  POST_WORKOUT: { fastProteinOnly: true },
  EARLY_DINNER: { lowFat: true, noHeavyCarbs: true },
};

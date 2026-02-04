import { Meal } from "../data/types";

function formatScaledQuantity(module: Meal["items"][number]["module"], multiplier?: number) {
  if (!multiplier || multiplier === 1) {
    return module.rawQty || module.cookedQty || module.qty;
  }
  if (module.servingAmount && module.servingUnit) {
    const amount = module.servingAmount * multiplier;
    const rounded = Math.round(amount * 10) / 10;
    return `${rounded} ${module.servingUnit}`;
  }
  return module.rawQty || module.cookedQty || module.qty;
}

export function formatItems(items: Meal["items"]) {
  return items
    .map((item) => {
      const qty = formatScaledQuantity(item.module, item.multiplier);
      return qty ? `${item.module.name} (${qty})` : item.module.name;
    })
    .join(", ");
}

export function formatPrepNotes(meal: Meal) {
  const notes = meal.prepNotes.filter(Boolean);
  return notes.length ? notes.join(" · ") : "Quick cook, minimal oil";
}

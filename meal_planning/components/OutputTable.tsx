import SectionTitle from "./SectionTitle";
import { Meal } from "../lib/data/types";
import { formatItems, formatPrepNotes } from "../lib/engine/format";

type Props = {
  meals: Meal[];
  proteinTarget: number;
  calorieTarget?: number;
  totals: {
    protein: number;
    fat: number;
    carbs: number;
    fiber: number;
    calories: number;
  };
};

export default function OutputTable({ meals, proteinTarget, calorieTarget, totals }: Props) {
  return (
    <section className="glass-panel rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionTitle>Today’s Meal Plan</SectionTitle>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-[#cbd4cc] bg-white px-3 py-1 text-xs uppercase tracking-[0.2em] text-[#5f6b63]">
            Protein target: {proteinTarget} g
          </span>
          {calorieTarget ? (
            <span className="rounded-full border border-[#cbd4cc] bg-white px-3 py-1 text-xs uppercase tracking-[0.2em] text-[#5f6b63]">
              Calorie target: {calorieTarget} kcal
            </span>
          ) : null}
          <span className="rounded-full border border-[#cbd4cc] bg-white px-3 py-1 text-xs uppercase tracking-[0.2em] text-[#5f6b63]">
            Total: {Math.round(totals.protein)}g P · {Math.round(totals.calories)} kcal
          </span>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-[0.2em] text-[#5f6b63]">
              <th className="py-2 pr-4">Time</th>
              <th className="py-2 pr-4">Meal</th>
              <th className="py-2 pr-4">Items</th>
              <th className="py-2 pr-4">Nutrition</th>
              <th className="py-2">Prep notes</th>
            </tr>
          </thead>
          <tbody>
            {meals.map((meal) => (
              <tr key={`${meal.slot}-${meal.time}`} className="border-t border-[#e1e6e0]">
                <td className="py-3 pr-4 font-medium text-[#1e2a24]">{meal.time}</td>
                <td className="py-3 pr-4 capitalize">{meal.label}</td>
                <td className="py-3 pr-4">{formatItems(meal.items)}</td>
                <td className="py-3 pr-4 text-xs text-[#5f6b63]">
                  {Math.round(meal.nutrition.protein)}g P · {Math.round(meal.nutrition.carbs)}g C ·{" "}
                  {Math.round(meal.nutrition.fat)}g F · {Math.round(meal.nutrition.calories)} kcal
                </td>
                <td className="py-3">{formatPrepNotes(meal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

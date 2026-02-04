"use client";

import { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import InputPanel from "../components/InputPanel";
import OutputTable from "../components/OutputTable";
import { GenerateOptions, generateMealPlan } from "../lib/engine/generateMealPlan";
import { normalizeInput } from "../lib/engine/normalize";
import { getIndiaSeasonFromMonth } from "../lib/engine/season";
import { UserInput } from "../lib/data/types";

const defaultInput: UserInput = {
  weightKg: 77,
  goal: "recomp",
  dietType: "veg",
  workout: true,
  workoutTime: "06:30",
  proteinTarget: undefined,
  calorieTarget: undefined,
  season: "winter",
  ibsSafe: false,
  fastingWindow: { start: "17:00", end: "05:00" },
  sensitivities: [],
  timePerMeal: 10,
  ingredients: "",
};

export default function Home() {
  const [input, setInput] = useState<UserInput>(defaultInput);
  const [lastOptions, setLastOptions] = useState<GenerateOptions>({});
  const normalized = useMemo(() => normalizeInput(input), [input]);
  const [plan, setPlan] = useState(() => generateMealPlan(normalized));

  useEffect(() => {
    const month = new Date().getMonth() + 1;
    setInput((prev) => ({ ...prev, season: getIndiaSeasonFromMonth(month) }));
  }, []);

  const runPlan = (options: GenerateOptions = {}) => {
    const result = generateMealPlan(normalized, options);
    setPlan(result);
    setLastOptions(options);
  };

  const lunchProteinId =
    plan.meals
      .find((meal) => meal.slot === "LUNCH")
      ?.items.find((item) => item.module.type === "protein")?.module.id ?? "";

  return (
    <div className="min-h-screen px-6 py-10 sm:px-10 lg:px-16">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <Header />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <InputPanel input={input} onChange={setInput} onGenerate={() => runPlan(lastOptions)} />

          <div className="flex flex-col gap-6">
            <OutputTable
              meals={plan.meals}
              proteinTarget={plan.targets.dailyProteinTarget}
              calorieTarget={plan.targets.dailyCalorieTarget}
              totals={plan.totals}
            />

            <div className="glass-panel rounded-3xl p-6">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => runPlan(lastOptions)}
                  className="rounded-full border border-[#cbd4cc] bg-white px-4 py-2 text-sm text-[#1e2a24] transition hover:border-[#1c6f58]"
                >
                  Regenerate meals
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runPlan({
                      preferIds: ["paneer", "moong_dal", "rajma", "chickpeas", "roti"],
                    })
                  }
                  className="rounded-full border border-[#cbd4cc] bg-white px-4 py-2 text-sm text-[#1e2a24] transition hover:border-[#1c6f58]"
                >
                  Make it Indian
                </button>
                <button
                  type="button"
                  onClick={() => runPlan({ lighter: true })}
                  className="rounded-full border border-[#cbd4cc] bg-white px-4 py-2 text-sm text-[#1e2a24] transition hover:border-[#1c6f58]"
                >
                  Make it lighter
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runPlan({
                      ...lastOptions,
                      avoidProteinBySlot: { LUNCH: lunchProteinId },
                    })
                  }
                  className="rounded-full border border-[#cbd4cc] bg-white px-4 py-2 text-sm text-[#1e2a24] transition hover:border-[#1c6f58]"
                >
                  Swap lunch protein
                </button>
              </div>
              <p className="mt-4 text-xs text-[#5f6b63]">
                Stateless generation. Every click rebuilds the plan using your constraints.
              </p>
            </div>
          </div>
        </div>

        <section className="rounded-3xl border border-dashed border-[#cbd4cc] px-6 py-4 text-sm text-[#5f6b63]">
          Constraint engine: protein anchor per main meal, earlier meals heavier,
          dinner light, fasting window respected, and module limits enforced.
        </section>
      </div>
    </div>
  );
}

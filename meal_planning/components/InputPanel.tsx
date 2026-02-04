import SectionTitle from "./SectionTitle";
import ToggleGroup from "./ToggleGroup";
import { Sensitivity, UserInput } from "../lib/data/types";

type Props = {
  input: UserInput;
  onChange: (next: UserInput) => void;
  onGenerate: () => void;
};

export default function InputPanel({ input, onChange, onGenerate }: Props) {
  return (
    <section className="glass-panel subtle-grid rounded-3xl p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <SectionTitle>Inputs</SectionTitle>
        <button
          type="button"
          onClick={onGenerate}
          className="rounded-full bg-[#d16b2c] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:brightness-95"
        >
          Generate plan
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <label className="flex flex-col gap-2 text-sm">
          Weight (kg)
          <input
            type="number"
            min={35}
            max={200}
            value={input.weightKg}
            onChange={(event) =>
              onChange({ ...input, weightKg: Number(event.target.value) })
            }
            className="rounded-2xl border border-[#cbd4cc] bg-white px-4 py-2"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm">
            Protein target (g)
            <input
              type="number"
              min={80}
              max={250}
              value={input.proteinTarget ?? ""}
              placeholder="Auto"
              onChange={(event) =>
                onChange({
                  ...input,
                  proteinTarget: event.target.value
                    ? Number(event.target.value)
                    : undefined,
                })
              }
              className="rounded-2xl border border-[#cbd4cc] bg-white px-4 py-2"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Calorie target (kcal)
            <input
              type="number"
              min={1200}
              max={4500}
              value={input.calorieTarget ?? ""}
              placeholder="Auto"
              onChange={(event) =>
                onChange({
                  ...input,
                  calorieTarget: event.target.value
                    ? Number(event.target.value)
                    : undefined,
                })
              }
              className="rounded-2xl border border-[#cbd4cc] bg-white px-4 py-2"
            />
          </label>
        </div>

        <ToggleGroup
          label="Goal"
          value={input.goal}
          options={[
            { label: "Fat loss", value: "fat_loss" },
            { label: "Recomp", value: "recomp" },
            { label: "Gain", value: "gain" },
          ]}
          onChange={(goal) => onChange({ ...input, goal })}
        />

        <ToggleGroup
          label="Diet type"
          value={input.dietType}
          options={[
            { label: "Veg", value: "veg" },
            { label: "Non-veg", value: "nonveg" },
          ]}
          onChange={(dietType) => onChange({ ...input, dietType })}
        />

        <ToggleGroup
          label="Season (India)"
          value={input.season}
          options={[
            { label: "Winter", value: "winter" },
            { label: "Summer", value: "summer" },
            { label: "Monsoon", value: "monsoon" },
          ]}
          onChange={(season) => onChange({ ...input, season })}
        />

        <label className="flex items-center gap-3 rounded-2xl border border-[#cbd4cc] bg-white px-4 py-3 text-sm">
          <input
            type="checkbox"
            checked={input.ibsSafe}
            onChange={(event) => onChange({ ...input, ibsSafe: event.target.checked })}
          />
          IBS-safe mode (digestion-friendly)
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm">
            Workout today?
            <select
              value={input.workout ? "yes" : "no"}
              onChange={(event) =>
                onChange({ ...input, workout: event.target.value === "yes" })
              }
              className="rounded-2xl border border-[#cbd4cc] bg-white px-4 py-2"
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Workout time
            <input
              type="time"
              value={input.workoutTime}
              onChange={(event) =>
                onChange({ ...input, workoutTime: event.target.value })
              }
              className="rounded-2xl border border-[#cbd4cc] bg-white px-4 py-2"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm">
            Fasting start
            <input
              type="time"
              value={input.fastingWindow?.start ?? "17:00"}
              onChange={(event) =>
                onChange({
                  ...input,
                  fastingWindow: {
                    start: event.target.value,
                    end: input.fastingWindow?.end ?? "05:00",
                  },
                })
              }
              className="rounded-2xl border border-[#cbd4cc] bg-white px-4 py-2"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Fasting end
            <input
              type="time"
              value={input.fastingWindow?.end ?? "05:00"}
              onChange={(event) =>
                onChange({
                  ...input,
                  fastingWindow: {
                    start: input.fastingWindow?.start ?? "17:00",
                    end: event.target.value,
                  },
                })
              }
              className="rounded-2xl border border-[#cbd4cc] bg-white px-4 py-2"
            />
          </label>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          Sensitivities
          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                { label: "Auto-immune", value: "autoimmune" },
                { label: "Gluten-free", value: "gluten_free" },
                { label: "Digestion", value: "digestion" },
              ] as { label: string; value: Sensitivity }[]
            ).map((option) => (
              <label
                key={option.value}
                className="flex items-center gap-2 rounded-2xl border border-[#cbd4cc] bg-white px-3 py-2"
              >
                <input
                  type="checkbox"
                  checked={input.sensitivities.includes(option.value)}
                  onChange={(event) => {
                    const next = event.target.checked
                      ? [...input.sensitivities, option.value]
                      : input.sensitivities.filter((value) => value !== option.value);
                    onChange({ ...input, sensitivities: next });
                  }}
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>

        <ToggleGroup
          label="Time per meal"
          value={`${input.timePerMeal}` as "5" | "10" | "20"}
          options={[
            { label: "5 min", value: "5" },
            { label: "10 min", value: "10" },
            { label: "20 min", value: "20" },
          ]}
          onChange={(value) =>
            onChange({ ...input, timePerMeal: Number(value) as 5 | 10 | 20 })
          }
        />

        <label className="flex flex-col gap-2 text-sm">
          Ingredients available (optional)
          <input
            type="text"
            placeholder="paneer, chana, cauliflower"
            value={input.ingredients ?? ""}
            onChange={(event) =>
              onChange({ ...input, ingredients: event.target.value })
            }
            className="rounded-2xl border border-[#cbd4cc] bg-white px-4 py-2"
          />
        </label>
      </div>
    </section>
  );
}

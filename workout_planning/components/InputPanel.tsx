import CheckboxGroup from "./CheckboxGroup";
import ToggleGroup from "./ToggleGroup";
import { equipmentOptions } from "../lib/data/exercises";
import { SessionType, Split, UserInput } from "../lib/data/types";

type Props = {
  input: UserInput;
  onChange: (next: UserInput) => void;
  onGenerate: () => void;
};

const splitSessions: Record<Split, SessionType[]> = {
  full_body: ["full_body"],
  upper_lower: ["upper", "lower"],
  push_pull_legs: ["push", "pull", "legs"],
};

export default function InputPanel({ input, onChange, onGenerate }: Props) {
  const sessions = splitSessions[input.split];
  const sessionValue = sessions.includes(input.sessionType)
    ? input.sessionType
    : sessions[0];

  return (
    <section className="panel rounded-3xl p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Inputs</h2>
        <button
          type="button"
          onClick={onGenerate}
          className="rounded-full bg-[#3df4b2] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#0f1419] transition hover:brightness-110"
        >
          Generate workout
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-xs uppercase tracking-[0.2em] text-[#8aa2b2]">
            Age
            <input
              type="number"
              min={16}
              max={70}
              value={input.age}
              onChange={(event) => onChange({ ...input, age: Number(event.target.value) })}
              className="rounded-2xl border border-[var(--border)] bg-[#0f161c] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="flex flex-col gap-2 text-xs uppercase tracking-[0.2em] text-[#8aa2b2]">
            Weight (kg)
            <input
              type="number"
              min={35}
              max={200}
              value={input.weightKg}
              onChange={(event) => onChange({ ...input, weightKg: Number(event.target.value) })}
              className="rounded-2xl border border-[var(--border)] bg-[#0f161c] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="flex flex-col gap-2 text-xs uppercase tracking-[0.2em] text-[#8aa2b2]">
            Height (cm)
            <input
              type="number"
              min={140}
              max={210}
              value={input.heightCm}
              onChange={(event) => onChange({ ...input, heightCm: Number(event.target.value) })}
              className="rounded-2xl border border-[var(--border)] bg-[#0f161c] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="flex flex-col gap-2 text-xs uppercase tracking-[0.2em] text-[#8aa2b2]">
            Max exercises
            <input
              type="number"
              min={4}
              max={10}
              value={input.maxExercises}
              onChange={(event) => onChange({ ...input, maxExercises: Number(event.target.value) })}
              className="rounded-2xl border border-[var(--border)] bg-[#0f161c] px-3 py-2 text-sm text-white"
            />
          </label>
        </div>

        <ToggleGroup
          label="Goal"
          value={input.goal}
          options={[
            { label: "Fat loss", value: "fat_loss" },
            { label: "Recomp", value: "recomp" },
            { label: "Muscle gain", value: "muscle_gain" },
            { label: "Strength", value: "strength" },
          ]}
          onChange={(goal) => onChange({ ...input, goal })}
        />

        <ToggleGroup
          label="Experience"
          value={input.experience}
          options={[
            { label: "Beginner", value: "beginner" },
            { label: "Intermediate", value: "intermediate" },
            { label: "Advanced", value: "advanced" },
          ]}
          onChange={(experience) => onChange({ ...input, experience })}
        />

        <ToggleGroup
          label="Duration"
          value={`${input.durationMins}` as "30" | "45" | "60" | "75"}
          options={[
            { label: "30 min", value: "30" },
            { label: "45 min", value: "45" },
            { label: "60 min", value: "60" },
            { label: "75 min", value: "75" },
          ]}
          onChange={(value) =>
            onChange({ ...input, durationMins: Number(value) as UserInput["durationMins"] })
          }
        />

        <ToggleGroup
          label="Training days / week"
          value={`${input.trainingDays}` as "2" | "3" | "4" | "5" | "6"}
          options={[
            { label: "2", value: "2" },
            { label: "3", value: "3" },
            { label: "4", value: "4" },
            { label: "5", value: "5" },
            { label: "6", value: "6" },
          ]}
          onChange={(value) =>
            onChange({ ...input, trainingDays: Number(value) as UserInput["trainingDays"] })
          }
        />

        <ToggleGroup
          label="Split"
          value={input.split}
          options={[
            { label: "Full body", value: "full_body" },
            { label: "Upper / Lower", value: "upper_lower" },
            { label: "Push / Pull / Legs", value: "push_pull_legs" },
          ]}
          onChange={(split) =>
            onChange({
              ...input,
              split,
              sessionType: splitSessions[split][0],
            })
          }
        />

        <ToggleGroup
          label="Today’s session"
          value={sessionValue}
          options={sessions.map((value) => ({
            value,
            label: value.replace("_", " "),
          }))}
          onChange={(sessionType) => onChange({ ...input, sessionType })}
        />

        <ToggleGroup
          label="Recovery"
          value={input.recovery}
          options={[
            { label: "Fresh", value: "fresh" },
            { label: "Okay", value: "okay" },
            { label: "Fatigued", value: "fatigued" },
          ]}
          onChange={(recovery) => onChange({ ...input, recovery })}
        />

        <CheckboxGroup
          label="Equipment available"
          values={input.equipmentAvailable}
          options={equipmentOptions}
          onChange={(equipmentAvailable) => onChange({ ...input, equipmentAvailable })}
          columns={3}
        />

        <CheckboxGroup
          label="Injuries / sensitivities"
          values={input.injuries}
          options={[
            { label: "Shoulder", value: "shoulder" },
            { label: "Knee", value: "knee" },
            { label: "Lower back", value: "lower_back" },
          ]}
          onChange={(injuries) => onChange({ ...input, injuries: injuries as UserInput["injuries"] })}
        />

        <label className="flex flex-col gap-2 text-xs uppercase tracking-[0.2em] text-[#8aa2b2]">
          Exercise exclusions (IDs, comma separated)
          <input
            type="text"
            value={input.exclusions.join(", ")}
            onChange={(event) =>
              onChange({
                ...input,
                exclusions: event.target.value
                  .split(",")
                  .map((value) => value.trim())
                  .filter(Boolean),
              })
            }
            className="rounded-2xl border border-[var(--border)] bg-[#0f161c] px-3 py-2 text-sm text-white"
          />
        </label>
      </div>
    </section>
  );
}

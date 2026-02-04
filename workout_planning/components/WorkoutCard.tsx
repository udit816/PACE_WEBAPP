import { ExercisePrescription } from "../lib/data/types";

type Props = {
  index: number;
  prescription: ExercisePrescription;
  substitutions: { id: string; name: string }[];
  onSwap: (exerciseId: string, substituteId: string) => void;
};

export default function WorkoutCard({ index, prescription, substitutions, onSwap }: Props) {
  const { exercise } = prescription;
  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[#0f161c] p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#8aa2b2]">
            {index + 1}. {exercise.movementPattern.replace("_", " ")}
          </p>
          <h3 className="mt-1 text-lg font-semibold text-white">{exercise.name}</h3>
          <p className="mt-1 text-sm text-[#8aa2b2]">
            {exercise.primaryMuscles.join(", ")}
            {exercise.secondaryMuscles?.length ? ` · ${exercise.secondaryMuscles.join(", ")}` : ""}
          </p>
        </div>
        <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs uppercase tracking-[0.2em] text-[#8aa2b2]">
          {exercise.equipmentType}
        </span>
      </div>
      <div className="mt-4 grid gap-2 text-sm text-[#e9f0f4] sm:grid-cols-2">
        <div>
          <span className="text-[#8aa2b2]">Prescription:</span> {prescription.sets} × {prescription.reps}
        </div>
        <div>
          <span className="text-[#8aa2b2]">Rest:</span> {prescription.restSeconds}s
        </div>
        <div>
          <span className="text-[#8aa2b2]">Intensity:</span> {prescription.rir}
        </div>
        <div>
          <span className="text-[#8aa2b2]">Load:</span> {prescription.loadGuidance}
        </div>
      </div>

      {substitutions.length ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#8aa2b2]">
          <label className="text-[#8aa2b2]">Swap:</label>
          <select
            className="rounded-full border border-[var(--border)] bg-[#0f161c] px-3 py-2 text-xs text-[#e9f0f4]"
            defaultValue=""
            onChange={(event) => {
              if (event.target.value) {
                onSwap(exercise.id, event.target.value);
              }
            }}
          >
            <option value="" disabled>
              Select substitution
            </option>
            {substitutions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
    </div>
  );
}

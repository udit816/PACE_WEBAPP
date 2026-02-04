import { Workout } from "../lib/data/types";
import WorkoutCard from "./WorkoutCard";

type Props = {
  workout: Workout;
  getSubstitutions: (exerciseId: string) => { id: string; name: string }[];
  onSwap: (exerciseId: string, substituteId: string) => void;
};

export default function OutputPanel({ workout, getSubstitutions, onSwap }: Props) {
  return (
    <section className="panel rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#8aa2b2]">Today's Workout</p>
          <h2 className="mt-1 text-2xl font-semibold text-white">
            {workout.sessionType.replace("_", " ")}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.2em]">
          <span className="chip rounded-full px-3 py-1 text-[#8aa2b2]">
            Duration: {workout.estimatedDuration} min
          </span>
          <span className="chip rounded-full px-3 py-1 text-[#8aa2b2]">
            Volume: {workout.volumeScore}
          </span>
          <span className="chip rounded-full px-3 py-1 text-[#8aa2b2]">
            Intensity: {workout.intensity}
          </span>
        </div>
      </div>

      <div className="mt-4 text-sm text-[#8aa2b2]">
        Muscles hit: {workout.muscleGroups.join(", ")}
      </div>

      <div className="mt-4 grid gap-3 text-xs text-[#8aa2b2] sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[#0f161c] p-3">
          <span className="font-semibold text-[#e9f0f4]">Warm-up</span>
          <div className="mt-2 space-y-1">
            {workout.warmup.map((item) => (
              <div key={item}>• {item}</div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[#0f161c] p-3">
          <span className="font-semibold text-[#e9f0f4]">Mobility</span>
          <div className="mt-2 space-y-1">
            {workout.mobility.map((item) => (
              <div key={item}>• {item}</div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[#0f161c] p-3">
          <span className="font-semibold text-[#e9f0f4]">Cardio</span>
          <div className="mt-2 space-y-1">
            {workout.cardio.length ? workout.cardio.map((item) => <div key={item}>• {item}</div>) : <div>• Optional</div>}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[#0f161c] p-3">
          <span className="font-semibold text-[#e9f0f4]">Cooldown / Stretch</span>
          <div className="mt-2 space-y-1">
            {workout.cooldown.map((item) => (
              <div key={item}>• {item}</div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[#0f161c] p-3 text-xs text-[#8aa2b2]">
        <span className="font-semibold text-[#e9f0f4]">Interpret:</span>
        <div className="mt-2 space-y-1">
          <div>4 × 6–10 = 4 sets, each set in the 6–10 rep range.</div>
          <div>RIR 2–3 = stop with ~2–3 reps in reserve.</div>
          <div>RPE 7–8 = hard effort, ~2–3 reps left in the tank.</div>
        </div>
      </div>

      <div className="mt-6 grid gap-4">
        {workout.exercises.length ? (
          workout.exercises.map((prescription, index) => (
            <WorkoutCard
              key={prescription.exercise.id}
              index={index}
              prescription={prescription}
              substitutions={getSubstitutions(prescription.exercise.id)}
              onSwap={onSwap}
            />
          ))
        ) : (
          <div className="rounded-3xl border border-dashed border-[var(--border)] p-6 text-sm text-[#8aa2b2]">
            No exercises matched your constraints. Try adding equipment or reducing exclusions.
          </div>
        )}
      </div>
    </section>
  );
}

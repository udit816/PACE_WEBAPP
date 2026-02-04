"use client";

import { useMemo, useState } from "react";
import Header from "../components/Header";
import InputPanel from "../components/InputPanel";
import OutputPanel from "../components/OutputPanel";
import { GenerateOptions, generateWorkout, getSubstitutions } from "../lib/engine/generateWorkout";
import { UserInput } from "../lib/data/types";

const defaultInput: UserInput = {
  age: 28,
  heightCm: 175,
  weightKg: 75,
  experience: "beginner",
  goal: "recomp",
  durationMins: 60,
  split: "full_body",
  sessionType: "full_body",
  trainingDays: 4,
  recovery: "okay",
  equipmentAvailable: ["machines", "dumbbell", "cable_machine", "leg_press", "lat_pulldown", "seated_row"],
  injuries: [],
  exclusions: [],
  maxExercises: 7,
};

export default function Home() {
  const [input, setInput] = useState<UserInput>(defaultInput);
  const [options, setOptions] = useState<GenerateOptions>({});
  const [lastOptions, setLastOptions] = useState<GenerateOptions>({});
  const workout = useMemo(() => generateWorkout(input, options), [input, options]);

  const runGenerate = (next: GenerateOptions = {}) => {
    setOptions(next);
    setLastOptions(next);
  };

  const handleSwap = (exerciseId: string, substituteId: string) => {
    const next = {
      ...lastOptions,
      swaps: { ...(lastOptions.swaps ?? {}), [exerciseId]: substituteId },
    };
    runGenerate(next);
  };

  const swapFirstExercise = () => {
    const first = workout.exercises[0];
    if (!first) return;
    const subs = getSubstitutions(input, first.exercise.id);
    if (!subs.length) return;
    handleSwap(first.exercise.id, subs[0].id);
  };

  return (
    <div className="min-h-screen px-6 py-10 sm:px-10 lg:px-16">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <Header />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <InputPanel input={input} onChange={setInput} onGenerate={() => runGenerate(lastOptions)} />

          <div className="flex flex-col gap-6">
            <OutputPanel
              workout={workout}
              getSubstitutions={(id) =>
                getSubstitutions(input, id).map((exercise) => ({
                  id: exercise.id,
                  name: exercise.name,
                }))
              }
              onSwap={handleSwap}
            />

            <section className="panel rounded-3xl p-5">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => runGenerate(lastOptions)}
                  className="rounded-full border border-[var(--border)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#8aa2b2] hover:border-[#3df4b2]"
                >
                  Regenerate workout
                </button>
                <button
                  type="button"
                  onClick={() => runGenerate({ ...lastOptions, intensity: "lighter" })}
                  className="rounded-full border border-[var(--border)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#8aa2b2] hover:border-[#3df4b2]"
                >
                  Make it lighter
                </button>
                <button
                  type="button"
                  onClick={() => runGenerate({ ...lastOptions, intensity: "harder" })}
                  className="rounded-full border border-[var(--border)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#8aa2b2] hover:border-[#3df4b2]"
                >
                  Make it harder
                </button>
                <button
                  type="button"
                  onClick={swapFirstExercise}
                  className="rounded-full border border-[var(--border)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#8aa2b2] hover:border-[#3df4b2]"
                >
                  Swap exercise
                </button>
              </div>
              <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[#8aa2b2]">
                Stateless generation. Every click rebuilds the plan using your constraints.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

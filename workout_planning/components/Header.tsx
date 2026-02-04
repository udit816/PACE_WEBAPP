export default function Header() {
  return (
    <header className="flex flex-col gap-3">
      <p className="text-xs uppercase tracking-[0.45em] text-[#3df4b2]">
        PACE Training Engine
      </p>
      <h1 className="font-display text-4xl text-white sm:text-5xl">
        Constraint-First Workout Planner
      </h1>
      <p className="max-w-2xl text-sm text-[#8aa2b2] sm:text-base">
        Gym-realistic workouts with recovery-aware volume, equipment filters, and
        deterministic structure. No random exercise soup.
      </p>
    </header>
  );
}

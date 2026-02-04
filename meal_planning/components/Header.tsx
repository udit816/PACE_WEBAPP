export default function Header() {
  return (
    <header className="flex flex-col gap-3">
      <p className="text-sm uppercase tracking-[0.3em] text-[#1c6f58] font-body">
        PACE Framework
      </p>
      <h1 className="font-display text-4xl text-[#1e2a24] sm:text-5xl">
        Instant Meal Plan Generator
      </h1>
      <p className="max-w-xl text-base text-[#5f6b63] font-body">
        Real food. Constraint-first. Prep-aware. Generate a clean one-day plan
        in seconds with no accounts or storage.
      </p>
    </header>
  );
}

import { exercises } from "../data/exercises";
import { cardioOptions, cooldownOptions, mobilityOptions, warmupOptions } from "../data/accessories";
import { Exercise, ExercisePrescription, Goal, Recovery, SessionType, UserInput, Workout } from "../data/types";

export type GenerateOptions = {
  bias?: "upper" | "lower";
  intensity?: "lighter" | "harder";
  swaps?: Record<string, string>;
};

type ConstraintContext = {
  fatigueCeiling: number;
  maxExercises: number;
};

function hashString(input: string) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRng(seed: number) {
  return function mulberry32() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getFatigueCeiling(recovery: Recovery) {
  if (recovery === "fresh") return 18;
  if (recovery === "fatigued") return 12;
  return 15;
}

function buildConstraints(input: UserInput): ConstraintContext {
  return {
    fatigueCeiling: getFatigueCeiling(input.recovery),
    maxExercises: input.maxExercises,
  };
}

function equipmentAllowed(exercise: Exercise, available: string[]) {
  if (available.includes("machines") && exercise.equipmentType === "machine") return true;
  if (available.includes(exercise.equipmentType)) return true;
  if (exercise.equipmentType === "cable" && available.includes("cable_machine")) return true;
  if (exercise.equipmentId && available.includes(exercise.equipmentId)) return true;
  return false;
}

function filterExercises(input: UserInput) {
  return exercises.filter((exercise) => {
    if (!equipmentAllowed(exercise, input.equipmentAvailable)) return false;
    if (input.exclusions.includes(exercise.id)) return false;
    if (input.injuries.some((injury) => exercise.jointStress.includes(injury))) return false;
    if (input.experience === "beginner" && exercise.difficulty === "advanced") return false;
    if (input.experience === "intermediate" && exercise.difficulty === "advanced") return false;
    return true;
  });
}

export function getSubstitutions(input: UserInput, exerciseId: string) {
  const base = exercises.find((exercise) => exercise.id === exerciseId);
  if (!base) return [];
  const allowed = filterExercises(input);
  const baseSubs = base.substitutions ?? [];
  const fallback = allowed.filter(
    (exercise) =>
      exercise.id !== base.id && exercise.movementPattern === base.movementPattern
  );
  const candidates = baseSubs.length
    ? allowed.filter((exercise) => baseSubs.includes(exercise.id))
    : fallback;
  return candidates.slice(0, 5);
}

function buildSkeleton(session: SessionType) {
  if (session === "upper") {
    return ["horizontal_push", "horizontal_pull", "vertical_push", "vertical_pull", "isolation", "core"];
  }
  if (session === "lower") {
    return ["squat", "hinge", "isolation", "core"];
  }
  if (session === "push") {
    return ["horizontal_push", "vertical_push", "isolation", "core"];
  }
  if (session === "pull") {
    return ["horizontal_pull", "vertical_pull", "isolation", "core"];
  }
  if (session === "legs") {
    return ["squat", "hinge", "isolation", "core"];
  }
  return ["squat", "horizontal_push", "horizontal_pull", "hinge", "vertical_push", "core"];
}

function scoreExercise(exercise: Exercise, input: UserInput, options: GenerateOptions) {
  let score = 0;
  score += 6 - exercise.fatigueCost;
  if (exercise.difficulty === input.experience) score += 2;
  if (exercise.unilateral) score += 0.4;

  if (options.bias === "upper") {
    if (exercise.primaryMuscles.some((m) => ["Chest", "Back", "Shoulders", "Upper Chest", "Lats"].includes(m))) {
      score += 1.5;
    }
  }
  if (options.bias === "lower") {
    if (exercise.primaryMuscles.some((m) => ["Quads", "Hamstrings", "Glutes"].includes(m))) {
      score += 1.5;
    }
  }

  if (options.intensity === "harder") {
    score += exercise.fatigueCost * 0.4;
  }
  if (options.intensity === "lighter") {
    score -= exercise.fatigueCost * 0.4;
  }
  return score;
}

function pickExercise(
  candidates: Exercise[],
  input: UserInput,
  options: GenerateOptions,
  rng: () => number
) {
  if (!candidates.length) return undefined;
  const scored = candidates
    .map((exercise) => ({ exercise, score: scoreExercise(exercise, input, options) }))
    .sort((a, b) => b.score - a.score);
  const top = scored.slice(0, Math.min(4, scored.length));
  return top[Math.floor(rng() * top.length)].exercise;
}

function buildPrescription(goal: Goal, experience: UserInput["experience"]) {
  if (goal === "fat_loss") {
    return { sets: 3, reps: "10-15", rest: 60 };
  }
  if (goal === "muscle_gain") {
    return { sets: 4, reps: "6-10", rest: 120 };
  }
  if (goal === "strength") {
    return { sets: 4, reps: "3-6", rest: 150 };
  }
  return { sets: 4, reps: "6-12", rest: 90 };
}

function rirForExperience(experience: UserInput["experience"]) {
  if (experience === "beginner") return "RIR 2-3";
  if (experience === "advanced") return "RIR 0-1";
  return "RIR 1-2";
}

function loadGuidance(exercise: Exercise) {
  if (exercise.equipmentType === "bodyweight") return "Bodyweight or assisted";
  if (exercise.equipmentType === "machine") return "Moderate load, controlled tempo";
  if (exercise.equipmentType === "barbell") return "RPE 7-8";
  if (exercise.equipmentType === "dumbbell") return "RPE 7-8";
  return "RPE 7";
}

function estimateDuration(exercises: ExercisePrescription[]) {
  const totalSets = exercises.reduce((sum, ex) => sum + ex.sets, 0);
  const avgRest = exercises.reduce((sum, ex) => sum + ex.restSeconds, 0) / exercises.length;
  const workTime = totalSets * 45;
  return Math.round((workTime + totalSets * avgRest) / 60);
}

function volumeScore(exercises: ExercisePrescription[]) {
  const totalSets = exercises.reduce((sum, ex) => sum + ex.sets, 0);
  if (totalSets <= 18) return "low";
  if (totalSets <= 26) return "medium";
  return "high";
}

function intensityScore(goal: Goal) {
  if (goal === "strength") return "high";
  if (goal === "muscle_gain") return "high";
  if (goal === "fat_loss") return "moderate";
  return "moderate";
}

export function generateWorkout(input: UserInput, options: GenerateOptions = {}): Workout {
  const seed = hashString(JSON.stringify({ input, options }));
  const rng = createRng(seed);
  const constraints = buildConstraints(input);
  const candidates = filterExercises(input);
  const skeleton = buildSkeleton(input.sessionType);
  const selected: Exercise[] = [];
  let totalFatigue = 0;

  skeleton.forEach((slot) => {
    if (selected.length >= constraints.maxExercises) return;
    const slotCandidates = candidates.filter((exercise) => exercise.movementPattern === slot);
    const chosen = pickExercise(slotCandidates, input, options, rng);
    if (chosen && !selected.find((ex) => ex.id === chosen.id)) {
      selected.push(chosen);
      totalFatigue += chosen.fatigueCost;
    }
  });

  if (selected.length < constraints.maxExercises) {
    const remaining = candidates.filter((exercise) => !selected.find((ex) => ex.id === exercise.id));
    while (selected.length < constraints.maxExercises && remaining.length) {
      const pick = pickExercise(remaining, input, options, rng);
      if (!pick) break;
      selected.push(pick);
      totalFatigue += pick.fatigueCost;
      remaining.splice(
        remaining.findIndex((ex) => ex.id === pick.id),
        1
      );
      if (totalFatigue >= constraints.fatigueCeiling) break;
    }
  }

  const swapped = selected.map((exercise) => {
    const swapId = options.swaps?.[exercise.id];
    if (!swapId) return exercise;
    const available = filterExercises(input);
    const candidate = available.find((item) => item.id === swapId);
    return candidate ?? exercise;
  });

  const prescription = buildPrescription(input.goal, input.experience);
  const exercisePrescriptions: ExercisePrescription[] = swapped.map((exercise) => ({
    exercise,
    sets: prescription.sets,
    reps: prescription.reps,
    restSeconds: prescription.rest,
    rir: rirForExperience(input.experience),
    loadGuidance: loadGuidance(exercise),
  }));

  const muscleGroups = Array.from(
    new Set(swapped.flatMap((exercise) => exercise.primaryMuscles))
  );

  const warmup = warmupOptions.slice(0, 2);
  const mobility = mobilityOptions.slice(0, 2);
  const cardioPool = cardioOptions[input.goal];
  const cardio = cardioPool ? [cardioPool[Math.floor(rng() * cardioPool.length)]] : [];
  const cooldown = cooldownOptions.slice(0, 2);

  return {
    sessionType: input.sessionType,
    estimatedDuration: estimateDuration(exercisePrescriptions),
    volumeScore: volumeScore(exercisePrescriptions),
    intensity: intensityScore(input.goal),
    muscleGroups,
    exercises: exercisePrescriptions,
    warmup,
    mobility,
    cardio,
    cooldown,
  };
}

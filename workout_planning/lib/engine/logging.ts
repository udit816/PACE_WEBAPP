import { Workout } from "../data/types";

export type LoggedSet = {
  weightKg?: number;
  reps: number;
  rir?: number;
  rpe?: number;
  completed?: boolean;
};

export type LoggedExercise = {
  exerciseId: string;
  sets: LoggedSet[];
  notes?: string;
};

export type LoggedWorkout = {
  id: string;
  userId: string;
  goal: Workout["sessionType"];
  startTime: string;
  endTime?: string;
  perceivedRecovery: "fresh" | "okay" | "fatigued";
  exercises: LoggedExercise[];
};

export function estimateSetVolume(set: LoggedSet) {
  if (!set.weightKg || !set.completed) return 0;
  return set.weightKg * set.reps;
}

export function estimateWorkoutVolume(workout: LoggedWorkout) {
  return workout.exercises.reduce((sum, exercise) => {
    const volume = exercise.sets.reduce((setSum, set) => setSum + estimateSetVolume(set), 0);
    return sum + volume;
  }, 0);
}

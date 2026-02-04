export type Goal = "fat_loss" | "recomp" | "muscle_gain" | "strength";
export type Experience = "beginner" | "intermediate" | "advanced";
export type Split = "full_body" | "upper_lower" | "push_pull_legs";
export type SessionType = "full_body" | "upper" | "lower" | "push" | "pull" | "legs";
export type Recovery = "fresh" | "okay" | "fatigued";

export type MovementPattern =
  | "squat"
  | "hinge"
  | "horizontal_push"
  | "vertical_push"
  | "horizontal_pull"
  | "vertical_pull"
  | "carry"
  | "core"
  | "isolation";

export type EquipmentType = "machine" | "barbell" | "dumbbell" | "cable" | "bodyweight" | "kettlebell" | "smith";

export type Muscle = {
  id: string;
  name: string;
  region: "upper" | "lower" | "core";
};

export type Exercise = {
  id: string;
  name: string;
  equipmentType: EquipmentType;
  equipmentId?: string;
  difficulty: Experience;
  movementPattern: MovementPattern;
  fatigueCost: 1 | 2 | 3 | 4 | 5;
  jointStress: ("shoulder" | "knee" | "lower_back")[];
  unilateral?: boolean;
  requiresSpotter?: boolean;
  primaryMuscles: string[];
  secondaryMuscles?: string[];
  cues?: string;
  substitutions?: string[];
};

export type UserInput = {
  age: number;
  sex?: "male" | "female";
  heightCm: number;
  weightKg: number;
  experience: Experience;
  goal: Goal;
  durationMins: 30 | 45 | 60 | 75;
  split: Split;
  sessionType: SessionType;
  trainingDays: 2 | 3 | 4 | 5 | 6;
  recovery: Recovery;
  equipmentAvailable: string[];
  injuries: ("shoulder" | "knee" | "lower_back")[];
  exclusions: string[];
  maxExercises: number;
};

export type ExercisePrescription = {
  exercise: Exercise;
  sets: number;
  reps: string;
  restSeconds: number;
  rir: string;
  loadGuidance: string;
};

export type Workout = {
  sessionType: SessionType;
  estimatedDuration: number;
  volumeScore: "low" | "medium" | "high";
  intensity: "low" | "moderate" | "high";
  muscleGroups: string[];
  exercises: ExercisePrescription[];
  warmup: string[];
  mobility: string[];
  cardio: string[];
  cooldown: string[];
};

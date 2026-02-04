export const workoutLoggingSchema = `
workouts (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  planned BOOLEAN DEFAULT TRUE,
  goal TEXT CHECK (goal IN ('fat_loss', 'recomp', 'muscle_gain', 'strength')),
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  perceived_recovery TEXT CHECK (perceived_recovery IN ('fresh', 'okay', 'fatigued')),
  total_volume FLOAT,
  total_sets INTEGER,
  total_fatigue INTEGER,
  created_at TIMESTAMP
);

workout_exercises (
  id UUID PRIMARY KEY,
  workout_id UUID REFERENCES workouts(id),
  exercise_id UUID,
  order_index INTEGER,
  planned_sets INTEGER,
  actual_sets INTEGER,
  notes TEXT
);

exercise_sets (
  id UUID PRIMARY KEY,
  workout_exercise_id UUID REFERENCES workout_exercises(id),
  set_number INTEGER,
  weight FLOAT,
  reps INTEGER,
  rir INTEGER,
  rpe FLOAT,
  completed BOOLEAN DEFAULT TRUE
);

exercise_prs (
  user_id UUID,
  exercise_id UUID,
  pr_type TEXT CHECK (pr_type IN ('max_weight', 'max_reps', 'max_volume', 'estimated_1rm')),
  value FLOAT,
  achieved_at DATE,
  PRIMARY KEY (user_id, exercise_id, pr_type)
);
`;

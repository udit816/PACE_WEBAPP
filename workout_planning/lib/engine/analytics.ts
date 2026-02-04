export type WeeklyVolume = {
  muscle: string;
  volume: number;
};

export type PushPullBalance = {
  horizontalPush: number;
  horizontalPull: number;
  verticalPush: number;
  verticalPull: number;
};

export function getWeeklyVolumeByMuscle(): WeeklyVolume[] {
  return [];
}

export function getWeeklySetsByMuscle(): WeeklyVolume[] {
  return [];
}

export function getPushPullBalance(): PushPullBalance {
  return {
    horizontalPush: 0,
    horizontalPull: 0,
    verticalPush: 0,
    verticalPull: 0,
  };
}

export function getTrainingConsistency() {
  return {
    daysTrained: 0,
    plannedDays: 0,
  };
}

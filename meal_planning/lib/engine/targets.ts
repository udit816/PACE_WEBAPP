import { Goal, UserInput } from "../data/types";

const multipliers: Record<Goal, number> = {
  fat_loss: 1.8,
  recomp: 2.0,
  gain: 2.2,
};

export function calculateTargets(profile: UserInput) {
  const multiplier = multipliers[profile.goal] ?? 1.6;
  return {
    dailyProteinTarget: Math.round(profile.weightKg * multiplier),
  };
}

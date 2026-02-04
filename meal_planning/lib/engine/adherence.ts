export function scoreDailyProteinAdherence(percentage: number) {
  if (percentage >= 95) return 100;
  if (percentage >= 90) return 90;
  if (percentage >= 80) return 80;
  if (percentage >= 70) return 65;
  return 40;
}

export function scoreWeeklyProteinAdherence(dailyPercentages: number[]) {
  if (!dailyPercentages.length) return { score: 0, label: "No data" };
  const dailyScores = dailyPercentages.map(scoreDailyProteinAdherence);
  const average =
    dailyScores.reduce((sum, value) => sum + value, 0) / dailyScores.length;

  let label = "Protein leak detected";
  if (average >= 90) label = "Elite consistency";
  else if (average >= 75) label = "On track";
  else if (average >= 60) label = "Needs tightening";

  return { score: Math.round(average), label };
}

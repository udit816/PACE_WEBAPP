export function getIndiaSeasonFromMonth(month: number) {
  if (month >= 3 && month <= 6) return "summer";
  if (month >= 7 && month <= 9) return "monsoon";
  return "winter";
}

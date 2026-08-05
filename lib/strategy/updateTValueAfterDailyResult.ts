import type { DailyResult } from "@/types/strategy";
export function updateTValueAfterDailyResult(
  previousTValue: number,
  dailyResult: DailyResult,
  isSecondHalf: boolean,
  mode: "NORMAL" | "REVERSE" = "NORMAL",
): number {
  const filled = new Set(dailyResult.filledOrderLabels);
  let nextTValue = previousTValue;

  if (mode === "REVERSE") {
    if (filled.has("REVERSE_SELL")) nextTValue *= 0.95;
    if (filled.has("REVERSE_BUY")) nextTValue += (40 - nextTValue) * 0.25;
    return Math.max(0, nextTValue);
  }

  const buyRounds = filled.has("FIRST_BUY")
    ? 1
    : isSecondHalf
    ? Number(filled.has("STAR_BUY"))
    : (Number(filled.has("STAR_BUY") || filled.has("FIRST_BUY")) + Number(filled.has("AVG_BUY"))) * 0.5;

  if (filled.has("TARGET_SELL")) {
    return buyRounds > 0 ? Math.max(0, previousTValue * 0.25 + buyRounds) : 0;
  }

  nextTValue += buyRounds;

  if (filled.has("QUARTER_SELL")) {
    nextTValue *= 0.75;
  }

  return Math.max(0, nextTValue);
}

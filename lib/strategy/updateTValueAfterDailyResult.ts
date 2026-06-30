import type { DailyResult } from "@/types/strategy";
import { roundTo } from "@/lib/utils/number";

export function updateTValueAfterDailyResult(
  previousTValue: number,
  dailyResult: DailyResult,
  isSecondHalf: boolean,
): number {
  const filled = new Set(dailyResult.filledOrderLabels);
  let nextTValue = previousTValue;

  if (isSecondHalf) {
    if (filled.has("STAR_BUY") || filled.has("FIRST_BUY")) {
      nextTValue += 1;
    }
  } else {
    const buyFills = Number(filled.has("STAR_BUY") || filled.has("FIRST_BUY")) + Number(filled.has("AVG_BUY"));
    nextTValue += buyFills * 0.5;
  }

  if (filled.has("QUARTER_SELL")) {
    nextTValue *= 0.75;
  }

  return roundTo(Math.max(0, nextTValue), 4);
}

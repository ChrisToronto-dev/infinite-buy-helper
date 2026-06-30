import { roundTo } from "@/lib/utils/number";

export function calculateStarPrice(averagePrice: number, starPercent: number): number {
  if (averagePrice <= 0 || !Number.isFinite(averagePrice) || !Number.isFinite(starPercent)) {
    return 0;
  }

  return roundTo(averagePrice * (1 + starPercent / 100));
}

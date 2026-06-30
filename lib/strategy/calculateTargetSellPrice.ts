import { roundTo } from "@/lib/utils/number";

export function calculateTargetSellPrice(
  averagePrice: number,
  targetProfitRate: number,
): number {
  if (averagePrice <= 0 || !Number.isFinite(averagePrice)) return 0;
  return roundTo(averagePrice * (1 + targetProfitRate));
}

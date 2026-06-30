import { roundTo } from "@/lib/utils/number";

export function calculateOneBuyAmount(
  cashBalance: number,
  splitCount: number,
  tValue: number,
): number {
  const denominator = splitCount - tValue;
  if (!Number.isFinite(cashBalance) || denominator <= 0) return 0;
  return roundTo(cashBalance / denominator);
}

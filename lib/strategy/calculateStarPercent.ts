import { roundTo } from "@/lib/utils/number";

export function calculateStarPercent(tValue: number): number {
  if (!Number.isFinite(tValue)) return 0;
  return roundTo(15 - 0.75 * tValue, 6);
}

import { roundTo } from "@/lib/utils/number";

export function calculateReverseStarPrice(closingPrices: number[]): number {
  const valid = closingPrices.filter((price) => Number.isFinite(price) && price > 0).slice(-5);
  if (valid.length !== 5) return 0;
  return roundTo(valid.reduce((sum, price) => sum + price, 0) / 5);
}

export function calculateReverseSellQuantity(shares: number): number {
  return Math.floor(Math.max(0, shares) / 20);
}

export function calculateReverseBuyAmount(cashBalance: number): number {
  return roundTo(Math.max(0, cashBalance) / 4);
}

export function shouldReturnToNormalMode(close: number, averagePrice: number): boolean {
  return close > 0 && averagePrice > 0 && close > averagePrice * 0.85;
}

import { roundTo } from "@/lib/utils/number";

export function calculateOrderQuantity(
  targetAmount: number,
  limitPrice: number,
  allowFractionalShares: boolean,
): {
  quantity: number;
  estimatedAmount: number;
  unusedAmount: number;
} {
  if (targetAmount <= 0 || limitPrice <= 0) {
    return {
      quantity: 0,
      estimatedAmount: 0,
      unusedAmount: roundTo(Math.max(0, targetAmount)),
    };
  }

  if (allowFractionalShares) {
    return {
      quantity: roundTo(targetAmount / limitPrice, 4),
      estimatedAmount: roundTo(targetAmount),
      unusedAmount: 0,
    };
  }

  const quantity = Math.floor(targetAmount / limitPrice);
  const estimatedAmount = roundTo(quantity * limitPrice);

  return {
    quantity,
    estimatedAmount,
    unusedAmount: roundTo(targetAmount - estimatedAmount),
  };
}

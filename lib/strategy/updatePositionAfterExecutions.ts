import type { PositionState, TradeExecution } from "@/types/strategy";
import { calculateCalendarDayIndex, todayIso } from "@/lib/utils/date";
import { roundTo } from "@/lib/utils/number";

export function updatePositionAfterExecutions(
  previousPosition: PositionState,
  executions: TradeExecution[],
): PositionState {
  let cashBalance = previousPosition.cashBalance;
  let shares = previousPosition.shares;
  let averagePrice = previousPosition.averagePrice;

  for (const execution of executions) {
    if (execution.filledQuantity <= 0 || execution.filledPrice <= 0) continue;

    const totalAmount = execution.totalAmount || execution.filledPrice * execution.filledQuantity;
    const fee = execution.fee || 0;

    if (execution.side === "BUY") {
      const newShares = shares + execution.filledQuantity;
      averagePrice =
        newShares > 0
          ? ((shares * averagePrice) + (execution.filledQuantity * execution.filledPrice)) / newShares
          : 0;
      shares = newShares;
      cashBalance -= totalAmount + fee;
    } else {
      shares = Math.max(0, shares - execution.filledQuantity);
      cashBalance += totalAmount - fee;
      if (shares === 0) averagePrice = 0;
    }
  }

  const today = todayIso();

  return {
    ...previousPosition,
    cashBalance: roundTo(Math.max(0, cashBalance)),
    shares: roundTo(shares, 4),
    averagePrice: roundTo(averagePrice),
    mode: previousPosition.tValue > 39 ? "REVERSE_WARNING" : "NORMAL",
    calendarDayIndex: calculateCalendarDayIndex(previousPosition.cycleStartDate, today),
    updatedAt: today,
  };
}

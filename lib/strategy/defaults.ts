import type { PositionState, StrategyConfig } from "@/types/strategy";
import { todayIso } from "@/lib/utils/date";

export const defaultStrategyConfig: StrategyConfig = {
  symbol: "TQQQ",
  splitCount: 40,
  totalCapital: 8000,
  targetProfitRate: 0.15,
  allowFractionalShares: true,
  reverseModeEnabled: true,
};

export function createDefaultPositionState(date = todayIso()): PositionState {
  return {
    cashBalance: 8000,
    shares: 0,
    averagePrice: 0,
    tValue: 0,
    mode: "NORMAL",
    cycleId: "cycle-1",
    cycleStartDate: date,
    calendarDayIndex: 1,
    recentClosingPrices: [],
    reverseDayIndex: 0,
    updatedAt: date,
  };
}

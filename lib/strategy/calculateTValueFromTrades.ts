import type { DailyResult, TradeExecution } from "@/types/strategy";
import { updateTValueAfterDailyResult } from "./updateTValueAfterDailyResult";

export function calculateTValueFromTrades(
  trades: TradeExecution[],
  splitCount = 40,
): number {
  const tradesByDate = new Map<string, TradeExecution[]>();

  for (const trade of trades) {
    const dailyTrades = tradesByDate.get(trade.date) ?? [];
    dailyTrades.push(trade);
    tradesByDate.set(trade.date, dailyTrades);
  }

  let tValue = 0;
  for (const [date, dailyTrades] of [...tradesByDate.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const labels = dailyTrades.map((trade) => trade.label);
    const mode = labels.some((label) => label === "REVERSE_BUY" || label === "REVERSE_SELL")
      ? "REVERSE"
      : "NORMAL";
    const dailyResult: DailyResult = {
      date,
      cycleId: dailyTrades[0]?.cycleId ?? "",
      filledOrderLabels: labels,
    };

    tValue = updateTValueAfterDailyResult(
      tValue,
      dailyResult,
      tValue >= splitCount / 2,
      mode,
    );
  }

  return tValue;
}

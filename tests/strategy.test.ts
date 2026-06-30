import assert from "node:assert/strict";
import {
  calculateOneBuyAmount,
  calculateOrderQuantity,
  calculateStarPercent,
  calculateStarPrice,
  generateDailyOrders,
  updateTValueAfterDailyResult,
} from "@/lib/strategy";
import { defaultStrategyConfig } from "@/lib/strategy/defaults";
import type { PositionState } from "@/types/strategy";

const basePosition: PositionState = {
  cashBalance: 8000,
  shares: 10,
  averagePrice: 70,
  tValue: 10,
  mode: "NORMAL",
  cycleId: "cycle-1",
  cycleStartDate: "2026-06-29",
  calendarDayIndex: 1,
  updatedAt: "2026-06-29",
};

assert.equal(calculateOneBuyAmount(8000, 40, 0), 200);
assert.equal(calculateStarPercent(10), 7.5);
assert.equal(calculateStarPrice(70, 7.5), 75.25);

const firstHalfOrders = generateDailyOrders(defaultStrategyConfig, basePosition);
assert.equal(firstHalfOrders.find((order) => order.label === "STAR_BUY")?.targetAmount, 133.33);
assert.equal(firstHalfOrders.find((order) => order.label === "AVG_BUY")?.limitPrice, 70);

const secondHalfOrders = generateDailyOrders(defaultStrategyConfig, {
  ...basePosition,
  cashBalance: 4000,
  shares: 30,
  tValue: 25,
});
assert.equal(secondHalfOrders.filter((order) => order.side === "BUY").length, 1);
assert.equal(secondHalfOrders.find((order) => order.label === "STAR_BUY")?.limitPrice, 67.38);

assert.deepEqual(calculateOrderQuantity(100, 72.3, false), {
  quantity: 1,
  estimatedAmount: 72.3,
  unusedAmount: 27.7,
});

assert.equal(
  updateTValueAfterDailyResult(
    10,
    { date: "2026-06-29", cycleId: "cycle-1", filledOrderLabels: ["STAR_BUY", "AVG_BUY", "QUARTER_SELL"] },
    false,
  ),
  8.25,
);

assert.equal(generateDailyOrders(defaultStrategyConfig, { ...basePosition, tValue: 40 }).length, 0);

console.log("strategy tests passed");

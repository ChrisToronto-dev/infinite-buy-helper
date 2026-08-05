import assert from "node:assert/strict";
import {
  calculateOneBuyAmount,
  calculateOrderQuantity,
  calculateStarPercent,
  calculateStarPrice,
  calculateReverseBuyAmount,
  calculateReverseSellQuantity,
  calculateReverseStarPrice,
  calculateTValueFromTrades,
  generateDailyOrders,
  updateTValueAfterDailyResult,
} from "@/lib/strategy";
import { defaultStrategyConfig } from "@/lib/strategy/defaults";
import type { PositionState } from "@/types/strategy";
import type { TradeExecution } from "@/types/strategy";

const basePosition: PositionState = {
  cashBalance: 8000,
  shares: 10,
  averagePrice: 70,
  tValue: 10,
  mode: "NORMAL",
  cycleId: "cycle-1",
  cycleStartDate: "2026-06-29",
  calendarDayIndex: 1,
  recentClosingPrices: [],
  reverseDayIndex: 0,
  updatedAt: "2026-06-29",
};

assert.equal(calculateOneBuyAmount(8000, 40, 0), 200);
assert.equal(calculateStarPercent(10), 7.5);
assert.equal(calculateStarPrice(70, 7.5), 75.25);

const firstHalfOrders = generateDailyOrders(defaultStrategyConfig, basePosition);
assert.equal(firstHalfOrders.find((order) => order.label === "STAR_BUY")?.targetAmount, 133.33);
assert.equal(firstHalfOrders.find((order) => order.label === "STAR_BUY")?.limitPrice, 75.24);
assert.equal(firstHalfOrders.find((order) => order.label === "STAR_BUY")?.quantity, 1.7721);
assert.equal(firstHalfOrders.find((order) => order.label === "STAR_BUY")?.unusedAmount, 0);
assert.equal(firstHalfOrders.find((order) => order.label === "QUARTER_SELL")?.quantity, 2.5);
assert.equal(firstHalfOrders.find((order) => order.label === "TARGET_SELL")?.quantity, 7.5);

const smallPositionOrders = generateDailyOrders(defaultStrategyConfig, { ...basePosition, shares: 2 });
assert.equal(smallPositionOrders.find((order) => order.label === "QUARTER_SELL")?.quantity, 0.5);
assert.equal(smallPositionOrders.find((order) => order.label === "TARGET_SELL")?.quantity, 1.5);
assert.equal(firstHalfOrders.find((order) => order.label === "AVG_BUY")?.limitPrice, 70);

const secondHalfOrders = generateDailyOrders(defaultStrategyConfig, {
  ...basePosition,
  cashBalance: 4000,
  shares: 30,
  tValue: 25,
});
assert.equal(secondHalfOrders.filter((order) => order.side === "BUY").length, 1);
assert.equal(secondHalfOrders.find((order) => order.label === "STAR_BUY")?.limitPrice, 67.37);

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

assert.equal(calculateOneBuyAmount(7820, 40, 1), 200.51);
assert.equal(updateTValueAfterDailyResult(0, { date: "2026-06-29", cycleId: "cycle-1", filledOrderLabels: ["FIRST_BUY"] }, false), 1);
assert.equal(updateTValueAfterDailyResult(8, { date: "2026-06-29", cycleId: "cycle-1", filledOrderLabels: ["TARGET_SELL", "STAR_BUY"] }, false), 2.5);
assert.equal(calculateReverseStarPrice([60, 61, 62, 63, 64]), 62);
assert.equal(calculateReverseSellQuantity(198), 9);
assert.equal(calculateReverseBuyAmount(800), 200);
assert.equal(updateTValueAfterDailyResult(40, { date: "2026-06-29", cycleId: "cycle-1", filledOrderLabels: ["REVERSE_SELL"] }, true, "REVERSE"), 38);

const reverseFirstDay = generateDailyOrders(defaultStrategyConfig, {
  ...basePosition, mode: "REVERSE", tValue: 40, shares: 198,
  reverseDayIndex: 1, recentClosingPrices: [60, 61, 62, 63, 64],
});
assert.equal(reverseFirstDay.length, 1);
assert.equal(reverseFirstDay[0].orderType, "MOC");
assert.equal(reverseFirstDay[0].quantity, 9);

const tTrades: TradeExecution[] = [
  { id: "1", date: "2026-01-02", cycleId: "cycle-1", symbol: "TQQQ", side: "BUY", orderType: "LOC", label: "FIRST_BUY", filledPrice: 70, filledQuantity: 2, totalAmount: 140, fee: 0 },
  { id: "2", date: "2026-01-03", cycleId: "cycle-1", symbol: "TQQQ", side: "BUY", orderType: "LOC", label: "STAR_BUY", filledPrice: 71, filledQuantity: 1, totalAmount: 71, fee: 0 },
  { id: "3", date: "2026-01-03", cycleId: "cycle-1", symbol: "TQQQ", side: "BUY", orderType: "LOC", label: "AVG_BUY", filledPrice: 70, filledQuantity: 1, totalAmount: 70, fee: 0 },
  { id: "4", date: "2026-01-04", cycleId: "cycle-1", symbol: "TQQQ", side: "SELL", orderType: "LOC", label: "QUARTER_SELL", filledPrice: 75, filledQuantity: 1, totalAmount: 75, fee: 0 },
];
assert.equal(calculateTValueFromTrades(tTrades), 1.5);
assert.equal(calculateTValueFromTrades(tTrades.filter((trade) => trade.id !== "4")), 2);

console.log("strategy tests passed");

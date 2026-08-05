"use client";

import { useEffect, useMemo, useState } from "react";
import type { PositionState, StrategyConfig, TradeExecution } from "@/types/strategy";
import {
  createDefaultPositionState,
  calculateTValueFromTrades,
  defaultStrategyConfig,
  generateDailyOrders,
  updatePositionAfterExecutions,
} from "@/lib/strategy";
import {
  loadPositionState,
  loadStrategyConfig,
  loadTradeExecutions,
  resetAllStorage,
  saveDailyOrders,
  savePositionState,
  saveStrategyConfig,
  saveTradeExecutions,
} from "@/lib/storage/localStorage";
import { calculateCalendarDayIndex, todayIso } from "@/lib/utils/date";

function rebuildPositionFromTrades(
  config: StrategyConfig,
  currentPosition: PositionState,
  trades: TradeExecution[],
): PositionState {
  const cycleTrades = trades.filter((trade) => trade.cycleId === currentPosition.cycleId);
  const orderedTrades = [...cycleTrades].reverse().sort((a, b) => a.date.localeCompare(b.date));
  const tValue = calculateTValueFromTrades(orderedTrades, config.splitCount);
  const recalculated = updatePositionAfterExecutions(
    {
      ...createDefaultPositionState(currentPosition.cycleStartDate),
      cashBalance: config.totalCapital,
      cycleId: currentPosition.cycleId,
      recentClosingPrices: currentPosition.recentClosingPrices,
      reverseDayIndex: currentPosition.reverseDayIndex,
    },
    orderedTrades,
  );

  return {
    ...recalculated,
    tValue,
    mode: currentPosition.mode === "REVERSE" || tValue > 39 ? "REVERSE" : "NORMAL",
  };
}

export function useInfiniteBuyApp() {
  const [ready, setReady] = useState(false);
  const [config, setConfig] = useState<StrategyConfig>(defaultStrategyConfig);
  const [position, setPosition] = useState<PositionState>(createDefaultPositionState());
  const [trades, setTrades] = useState<TradeExecution[]>([]);
  const [referencePrice, setReferencePrice] = useState<number>(0);

  useEffect(() => {
    const loadedConfig = loadStrategyConfig();
    const loadedPosition = loadPositionState();
    const loadedTrades = loadTradeExecutions();
    const rebuiltPosition = loadedTrades.some((trade) => trade.cycleId === loadedPosition.cycleId)
      ? rebuildPositionFromTrades(loadedConfig, loadedPosition, loadedTrades)
      : loadedPosition;
    setConfig(loadedConfig);
    setPosition(rebuiltPosition);
    setTrades(loadedTrades);
    savePositionState(rebuiltPosition);
    setReady(true);
  }, []);

  const generatedOrders = useMemo(
    () => generateDailyOrders(config, position, referencePrice || undefined),
    [config, position, referencePrice],
  );

  function persistConfig(nextConfig: StrategyConfig) {
    setConfig(nextConfig);
    saveStrategyConfig(nextConfig);
  }

  function persistPosition(nextPosition: PositionState) {
    const today = todayIso();
    const shouldReverse = nextPosition.mode === "REVERSE";
    const normalized = {
      ...nextPosition,
      mode: shouldReverse ? "REVERSE" as const : "NORMAL" as const,
      reverseDayIndex: shouldReverse ? Math.max(1, nextPosition.reverseDayIndex || 1) : 0,
      recentClosingPrices: nextPosition.recentClosingPrices.slice(-5),
      calendarDayIndex: calculateCalendarDayIndex(nextPosition.cycleStartDate, today),
      updatedAt: today,
    };
    setPosition(normalized);
    savePositionState(normalized);
  }

  function applyTrades(nextTrades: TradeExecution[]) {
    setTrades(nextTrades);
    saveTradeExecutions(nextTrades);
    persistPosition(rebuildPositionFromTrades(config, position, nextTrades));
  }

  function addTrade(execution: TradeExecution) {
    applyTrades([execution, ...trades]);
  }

  function updateTrade(execution: TradeExecution) {
    const nextTrades = trades.map((trade) => (trade.id === execution.id ? execution : trade));
    applyTrades(nextTrades);
  }

  function deleteTrade(id: string) {
    const nextTrades = trades.filter((trade) => trade.id !== id);
    applyTrades(nextTrades);
  }

  function recalculatePositionFromTrades() {
    applyTrades(trades);
  }

  function resetCycle(useCurrentCash = true) {
    const today = todayIso();
    persistPosition({
      ...createDefaultPositionState(today),
      cycleId: `cycle-${Date.now()}`,
      cashBalance: useCurrentCash ? position.cashBalance : config.totalCapital,
    });
    saveDailyOrders([]);
  }

  function resetEverything() {
    resetAllStorage();
    setConfig(defaultStrategyConfig);
    setPosition(createDefaultPositionState());
    setTrades([]);
    setReferencePrice(0);
  }

  function setClosingPrices(prices: number[]) {
    persistPosition({ ...position, recentClosingPrices: prices.filter((price) => price > 0).slice(-5) });
  }

  function enterReverseMode() {
    persistPosition({ ...position, mode: "REVERSE", reverseDayIndex: 1 });
  }

  function returnToNormalMode() {
    persistPosition({ ...position, mode: "NORMAL", reverseDayIndex: 0 });
  }

  return {
    ready,
    config,
    position,
    trades,
    referencePrice,
    generatedOrders,
    setReferencePrice,
    persistConfig,
    persistPosition,
    addTrade,
    updateTrade,
    deleteTrade,
    recalculatePositionFromTrades,
    resetCycle,
    resetEverything,
    setClosingPrices,
    enterReverseMode,
    returnToNormalMode,
  };
}

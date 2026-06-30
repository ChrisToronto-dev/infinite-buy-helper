"use client";

import { useEffect, useMemo, useState } from "react";
import type { DailyOrder, DailyResult, PositionState, StrategyConfig, TradeExecution } from "@/types/strategy";
import {
  createDefaultPositionState,
  defaultStrategyConfig,
  generateDailyOrders,
  updatePositionAfterExecutions,
  updateTValueAfterDailyResult,
} from "@/lib/strategy";
import {
  loadDailyOrders,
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

export function useInfiniteBuyState() {
  const [ready, setReady] = useState(false);
  const [config, setConfig] = useState<StrategyConfig>(defaultStrategyConfig);
  const [position, setPosition] = useState<PositionState>(createDefaultPositionState());
  const [orders, setOrders] = useState<DailyOrder[]>([]);
  const [trades, setTrades] = useState<TradeExecution[]>([]);
  const [referencePrice, setReferencePrice] = useState<number>(0);

  useEffect(() => {
    setConfig(loadStrategyConfig());
    setPosition(loadPositionState());
    setOrders(loadDailyOrders());
    setTrades(loadTradeExecutions());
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
    const normalized = {
      ...nextPosition,
      mode: nextPosition.tValue > 39 ? "REVERSE_WARNING" as const : "NORMAL" as const,
      calendarDayIndex: calculateCalendarDayIndex(nextPosition.cycleStartDate, today),
      updatedAt: today,
    };
    setPosition(normalized);
    savePositionState(normalized);
  }

  function saveTodayOrders(nextOrders = generatedOrders) {
    setOrders(nextOrders);
    saveDailyOrders(nextOrders);
  }

  function recordDailyResult(filledOrderIds: string[]) {
    const selected = generatedOrders.filter((order) => filledOrderIds.includes(order.id));
    const result: DailyResult = {
      date: todayIso(),
      cycleId: position.cycleId,
      filledOrderLabels: selected.map((order) => order.label),
    };
    const tValue = updateTValueAfterDailyResult(
      position.tValue,
      result,
      position.tValue >= config.splitCount / 2,
    );

    persistPosition({
      ...position,
      tValue,
      mode: tValue > 39 ? "REVERSE_WARNING" : "NORMAL",
    });

    const stamped = generatedOrders.map((order) => ({
      ...order,
      status: filledOrderIds.includes(order.id) ? "FILLED" as const : order.status,
    }));
    saveTodayOrders(stamped);
  }

  function addTrade(execution: TradeExecution) {
    const nextTrades = [execution, ...trades];
    const recalculated = updatePositionAfterExecutions(position, [execution]);
    setTrades(nextTrades);
    saveTradeExecutions(nextTrades);
    persistPosition(recalculated);
  }

  function deleteTrade(id: string) {
    const nextTrades = trades.filter((trade) => trade.id !== id);
    setTrades(nextTrades);
    saveTradeExecutions(nextTrades);
  }

  function recalculatePositionFromTrades() {
    const base = createDefaultPositionState(position.cycleStartDate);
    const recalculated = updatePositionAfterExecutions(
      {
        ...base,
        cashBalance: config.totalCapital,
        cycleId: position.cycleId,
        cycleStartDate: position.cycleStartDate,
        tValue: position.tValue,
      },
      [...trades].reverse(),
    );
    persistPosition(recalculated);
  }

  function resetCycle(useCurrentCash = true) {
    const today = todayIso();
    persistPosition({
      ...createDefaultPositionState(today),
      cycleId: `cycle-${Date.now()}`,
      cashBalance: useCurrentCash ? position.cashBalance : config.totalCapital,
    });
    setOrders([]);
    saveDailyOrders([]);
  }

  function resetEverything() {
    resetAllStorage();
    setConfig(defaultStrategyConfig);
    setPosition(createDefaultPositionState());
    setOrders([]);
    setTrades([]);
    setReferencePrice(0);
  }

  return {
    ready,
    config,
    position,
    orders,
    trades,
    referencePrice,
    generatedOrders,
    setReferencePrice,
    persistConfig,
    persistPosition,
    saveTodayOrders,
    recordDailyResult,
    addTrade,
    deleteTrade,
    recalculatePositionFromTrades,
    resetCycle,
    resetEverything,
  };
}

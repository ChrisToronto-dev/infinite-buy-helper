"use client";

import type { DailyOrder, PositionState, StrategyConfig, TradeExecution } from "@/types/strategy";
import { createDefaultPositionState, defaultStrategyConfig } from "@/lib/strategy/defaults";
import { calculateCalendarDayIndex, todayIso } from "@/lib/utils/date";

export const STORAGE_KEYS = {
  strategyConfig: "ibh_strategy_config",
  positionState: "ibh_position_state",
  dailyOrders: "ibh_daily_orders",
  tradeExecutions: "ibh_trade_executions",
} as const;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadStrategyConfig(): StrategyConfig {
  return {
    ...defaultStrategyConfig,
    ...readJson<Partial<StrategyConfig>>(STORAGE_KEYS.strategyConfig, {}),
    symbol: "TQQQ",
    splitCount: 40,
    allowFractionalShares: true,
    reverseModeEnabled: true,
  };
}

export function saveStrategyConfig(config: StrategyConfig): void {
  writeJson(STORAGE_KEYS.strategyConfig, config);
}

export function loadPositionState(): PositionState {
  const fallback = createDefaultPositionState();
  const saved = readJson<Partial<PositionState>>(STORAGE_KEYS.positionState, {});
  const merged = { ...fallback, ...saved };
  const today = todayIso();

  return {
    ...merged,
    mode: merged.mode === "REVERSE" || (saved.mode as string) === "REVERSE_WARNING" ? "REVERSE" : "NORMAL",
    recentClosingPrices: Array.isArray(merged.recentClosingPrices) ? merged.recentClosingPrices.slice(-5) : [],
    reverseDayIndex: merged.mode === "REVERSE" || (saved.mode as string) === "REVERSE_WARNING" ? Math.max(1, merged.reverseDayIndex || 1) : 0,
    calendarDayIndex: calculateCalendarDayIndex(merged.cycleStartDate, today),
    updatedAt: today,
  };
}

export function savePositionState(position: PositionState): void {
  writeJson(STORAGE_KEYS.positionState, position);
}

export function loadDailyOrders(): DailyOrder[] {
  return readJson<DailyOrder[]>(STORAGE_KEYS.dailyOrders, []);
}

export function saveDailyOrders(orders: DailyOrder[]): void {
  writeJson(STORAGE_KEYS.dailyOrders, orders);
}

export function loadTradeExecutions(): TradeExecution[] {
  return readJson<TradeExecution[]>(STORAGE_KEYS.tradeExecutions, []);
}

export function saveTradeExecutions(executions: TradeExecution[]): void {
  writeJson(STORAGE_KEYS.tradeExecutions, executions);
}

export function resetAllStorage(): void {
  if (typeof window === "undefined") return;
  Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
}

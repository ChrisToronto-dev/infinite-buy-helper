"use client";

import type { PositionState, StrategyConfig } from "@/types/strategy";
import { nonNegativeNumber } from "@/lib/utils/number";

function NumberField({
  label,
  value,
  onChange,
  step = "0.01",
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-ink/70">{label}</span>
      <input
        className="mt-1 w-full rounded-md border border-ink/15 bg-white px-3 py-3 text-base outline-none focus:border-steel"
        min="0"
        onChange={(event) => onChange(nonNegativeNumber(event.target.value))}
        step={step}
        type="number"
        value={value}
      />
    </label>
  );
}

export function SettingsForm({
  config,
  position,
  onConfigChange,
  onPositionChange,
  onResetCycle,
  onResetAll,
}: {
  config: StrategyConfig;
  position: PositionState;
  onConfigChange: (config: StrategyConfig) => void;
  onPositionChange: (position: PositionState) => void;
  onResetCycle: () => void;
  onResetAll: () => void;
}) {
  return (
    <div className="space-y-5">
      <section className="rounded-md border border-ink/10 bg-white p-4 shadow-soft">
        <h2 className="text-lg font-black">Strategy</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            label="Total capital"
            onChange={(totalCapital) => onConfigChange({ ...config, totalCapital })}
            value={config.totalCapital}
          />
          <NumberField
            label="Max daily buy amount"
            onChange={(maxDailyBuyAmount) => onConfigChange({ ...config, maxDailyBuyAmount })}
            value={config.maxDailyBuyAmount}
          />
          <label className="flex items-center gap-3 rounded-md bg-paper p-3 text-sm font-semibold">
            <input
              checked={config.allowFractionalShares}
              className="h-5 w-5 accent-mint"
              onChange={(event) => onConfigChange({ ...config, allowFractionalShares: event.target.checked })}
              type="checkbox"
            />
            Allow fractional shares
          </label>
        </div>
      </section>

      <section className="rounded-md border border-ink/10 bg-white p-4 shadow-soft">
        <h2 className="text-lg font-black">Current Position</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            label="Cash balance"
            onChange={(cashBalance) => onPositionChange({ ...position, cashBalance })}
            value={position.cashBalance}
          />
          <NumberField
            label="Shares"
            onChange={(shares) => onPositionChange({ ...position, shares })}
            value={position.shares}
          />
          <NumberField
            label="Average price"
            onChange={(averagePrice) => onPositionChange({ ...position, averagePrice })}
            value={position.averagePrice}
          />
          <NumberField
            label="T value"
            onChange={(tValue) => onPositionChange({ ...position, tValue })}
            step="0.25"
            value={position.tValue}
          />
          <label className="block sm:col-span-2">
            <span className="text-sm font-bold text-ink/70">Cycle start date</span>
            <input
              className="mt-1 w-full rounded-md border border-ink/15 bg-white px-3 py-3 text-base outline-none focus:border-steel"
              onChange={(event) => onPositionChange({ ...position, cycleStartDate: event.target.value })}
              type="date"
              value={position.cycleStartDate}
            />
          </label>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <button
          className="rounded-md bg-steel px-4 py-3 font-bold text-white"
          onClick={onResetCycle}
          type="button"
        >
          Reset current cycle
        </button>
        <button
          className="rounded-md bg-coral px-4 py-3 font-bold text-white"
          onClick={onResetAll}
          type="button"
        >
          Reset all data
        </button>
      </section>
    </div>
  );
}

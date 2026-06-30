"use client";

import type { PositionState, StrategyConfig } from "@/types/strategy";
import { calculateOneBuyAmount, calculateStarPercent, calculateStarPrice, calculateTargetSellPrice } from "@/lib/strategy";
import { formatMoney } from "@/lib/utils/money";
import { formatQuantity } from "@/lib/utils/format";

function StatCard({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div className="rounded-md border border-ink/10 bg-white p-4 shadow-soft">
      <p className="text-xs font-bold uppercase text-ink/50">{label}</p>
      <p className="mt-2 text-2xl font-black text-ink">{value}</p>
      <p className="mt-2 text-xs leading-5 text-ink/60">{helper}</p>
    </div>
  );
}

export function DashboardSummary({
  config,
  position,
}: {
  config: StrategyConfig;
  position: PositionState;
}) {
  const oneBuyAmount = calculateOneBuyAmount(position.cashBalance, config.splitCount, position.tValue);
  const starPercent = calculateStarPercent(position.tValue);
  const starPrice = calculateStarPrice(position.averagePrice, starPercent);
  const targetSellPrice = calculateTargetSellPrice(position.averagePrice, config.targetProfitRate);

  return (
    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        helper="Strategy progress value used for all calculations."
        label="Current T Value"
        value={`${position.tValue} / ${config.splitCount}`}
      />
      <StatCard
        helper="Calendar count from the current cycle start date."
        label="Day Count"
        value={`Day ${position.calendarDayIndex}`}
      />
      <StatCard
        helper="Cash available for this cycle."
        label="Cash Balance"
        value={formatMoney(position.cashBalance)}
      />
      <StatCard
        helper="Current TQQQ share count."
        label="Shares"
        value={formatQuantity(position.shares)}
      />
      <StatCard
        helper="Cost basis used for star and target prices."
        label="Average Price"
        value={formatMoney(position.averagePrice)}
      />
      <StatCard
        helper="cashBalance / (40 - T value)."
        label="Today's One-Buy Amount"
        value={formatMoney(oneBuyAmount)}
      />
      <StatCard
        helper={`Star percent: ${starPercent}%.`}
        label="Star Price"
        value={formatMoney(starPrice)}
      />
      <StatCard
        helper="Average price multiplied by 1.15."
        label="Target Sell Price"
        value={formatMoney(targetSellPrice)}
      />
    </section>
  );
}

"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Disclaimer } from "@/components/Disclaimer";
import { TradeExecutionEditor } from "@/components/TradeExecutionEditor";
import { TradeHistory } from "@/components/TradeHistory";
import { useInfiniteBuyApp } from "@/components/useInfiniteBuyApp";
import type { TradeExecution } from "@/types/strategy";

export default function TradesPage() {
  const {
    ready,
    config,
    position,
    trades,
    addTrade,
    updateTrade,
    deleteTrade,
    recalculatePositionFromTrades,
  } = useInfiniteBuyApp();
  const [editingTrade, setEditingTrade] = useState<TradeExecution | null>(null);

  if (!ready) {
    return (
      <AppShell>
        <p className="text-sm text-ink/60">Loading saved data...</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h2 className="text-2xl font-black">Trade log</h2>
          <p className="mt-2 text-sm text-ink/65">
            Enter actual fills manually. Recalculate position after editing or deleting historical entries.
          </p>
        </div>

        <TradeExecutionEditor
          config={config}
          cycleId={position.cycleId}
          editingTrade={editingTrade}
          onAdd={addTrade}
          onCancelEdit={() => setEditingTrade(null)}
          onUpdate={updateTrade}
        />

        <button className="w-full rounded-md bg-steel px-4 py-3 font-bold text-white" onClick={recalculatePositionFromTrades} type="button">
          Recalculate position
        </button>

        <TradeHistory onDelete={deleteTrade} onEdit={setEditingTrade} trades={trades} />
        <Disclaimer />
      </div>
    </AppShell>
  );
}

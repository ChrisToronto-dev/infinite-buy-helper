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
  } = useInfiniteBuyApp();
  const [editingTrade, setEditingTrade] = useState<TradeExecution | null>(null);

  if (!ready) {
    return (
      <AppShell>
        <p className="text-sm text-ink/60">저장된 데이터를 불러오는 중...</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h2 className="text-2xl font-black">거래 기록</h2>
          <p className="mt-2 text-sm text-ink/65">
            장 마감 후 실제 체결가와 수량을 입력하세요. 거래를 추가·수정·삭제할 때 T와 잔고가 처음부터 자동 재계산됩니다.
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

        <TradeHistory onDelete={deleteTrade} onEdit={setEditingTrade} trades={trades} />
        <Disclaimer />
      </div>
    </AppShell>
  );
}

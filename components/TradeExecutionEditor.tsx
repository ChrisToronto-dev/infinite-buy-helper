"use client";

import { useEffect, useState } from "react";
import type { OrderLabel, OrderSide, OrderType, StrategyConfig, TradeExecution } from "@/types/strategy";
import { todayIso } from "@/lib/utils/date";
import { nonNegativeNumber, roundTo } from "@/lib/utils/number";

const labels: OrderLabel[] = ["FIRST_BUY", "STAR_BUY", "AVG_BUY", "QUARTER_SELL", "TARGET_SELL"];

export function TradeExecutionEditor({
  config,
  cycleId,
  editingTrade,
  onAdd,
  onUpdate,
  onCancelEdit,
}: {
  config: StrategyConfig;
  cycleId: string;
  editingTrade: TradeExecution | null;
  onAdd: (execution: TradeExecution) => void;
  onUpdate: (execution: TradeExecution) => void;
  onCancelEdit: () => void;
}) {
  const [side, setSide] = useState<OrderSide>("BUY");
  const [orderType, setOrderType] = useState<OrderType>("LOC");
  const [label, setLabel] = useState<OrderLabel>("STAR_BUY");
  const [filledPrice, setFilledPrice] = useState(0);
  const [filledQuantity, setFilledQuantity] = useState(0);
  const [fee, setFee] = useState(0);
  const [date, setDate] = useState(todayIso());

  useEffect(() => {
    if (!editingTrade) return;
    setSide(editingTrade.side);
    setOrderType(editingTrade.orderType);
    setLabel(editingTrade.label);
    setFilledPrice(editingTrade.filledPrice);
    setFilledQuantity(editingTrade.filledQuantity);
    setFee(editingTrade.fee);
    setDate(editingTrade.date);
  }, [editingTrade]);

  function resetForm() {
    setFilledPrice(0);
    setFilledQuantity(0);
    setFee(0);
    onCancelEdit();
  }

  function submit() {
    if (filledPrice <= 0 || filledQuantity <= 0) return;

    const execution: TradeExecution = {
      id: editingTrade?.id ?? `trade-${Date.now()}`,
      date,
      cycleId,
      symbol: config.symbol,
      side,
      orderType,
      label,
      filledPrice,
      filledQuantity,
      totalAmount: roundTo(filledPrice * filledQuantity),
      fee,
    };

    if (editingTrade) {
      onUpdate(execution);
    } else {
      onAdd(execution);
    }
    resetForm();
  }

  return (
    <section className="rounded-md border border-ink/10 bg-white p-4 shadow-soft">
      <h2 className="text-lg font-black">{editingTrade ? "Edit execution" : "Manual execution entry"}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-bold text-ink/70">Date</span>
          <input className="mt-1 w-full rounded-md border border-ink/15 px-3 py-3" onChange={(event) => setDate(event.target.value)} type="date" value={date} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-ink/70">Side</span>
          <select className="mt-1 w-full rounded-md border border-ink/15 px-3 py-3" onChange={(event) => setSide(event.target.value as OrderSide)} value={side}>
            <option>BUY</option>
            <option>SELL</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-ink/70">Order type</span>
          <select className="mt-1 w-full rounded-md border border-ink/15 px-3 py-3" onChange={(event) => setOrderType(event.target.value as OrderType)} value={orderType}>
            <option>LOC</option>
            <option>LIMIT</option>
            <option>MOC</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-ink/70">Label</span>
          <select className="mt-1 w-full rounded-md border border-ink/15 px-3 py-3" onChange={(event) => setLabel(event.target.value as OrderLabel)} value={label}>
            {labels.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-ink/70">Filled price</span>
          <input className="mt-1 w-full rounded-md border border-ink/15 px-3 py-3" min="0" onChange={(event) => setFilledPrice(nonNegativeNumber(event.target.value))} step="0.01" type="number" value={filledPrice} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-ink/70">Filled quantity</span>
          <input className="mt-1 w-full rounded-md border border-ink/15 px-3 py-3" min="0" onChange={(event) => setFilledQuantity(nonNegativeNumber(event.target.value))} step="0.0001" type="number" value={filledQuantity} />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-bold text-ink/70">Fee</span>
          <input className="mt-1 w-full rounded-md border border-ink/15 px-3 py-3" min="0" onChange={(event) => setFee(nonNegativeNumber(event.target.value))} step="0.01" type="number" value={fee} />
        </label>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button className="rounded-md bg-ink px-4 py-3 font-bold text-white" onClick={submit} type="button">
          {editingTrade ? "Save execution" : "Add execution"}
        </button>
        {editingTrade ? (
          <button className="rounded-md bg-paper px-4 py-3 font-bold text-ink" onClick={resetForm} type="button">
            Cancel edit
          </button>
        ) : null}
      </div>
    </section>
  );
}

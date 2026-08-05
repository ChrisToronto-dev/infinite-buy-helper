"use client";

import { useEffect, useState } from "react";
import type { OrderLabel, OrderSide, OrderType, StrategyConfig, TradeExecution } from "@/types/strategy";
import { labelToText } from "@/lib/utils/format";
import { todayIso } from "@/lib/utils/date";
import { nonNegativeNumber, roundTo } from "@/lib/utils/number";

const labels: OrderLabel[] = ["FIRST_BUY", "STAR_BUY", "AVG_BUY", "QUARTER_SELL", "TARGET_SELL", "REVERSE_BUY", "REVERSE_SELL"];

export function TradeExecutionEditor({ config, cycleId, editingTrade, onAdd, onUpdate, onCancelEdit }: { config: StrategyConfig; cycleId: string; editingTrade: TradeExecution | null; onAdd: (execution: TradeExecution) => void; onUpdate: (execution: TradeExecution) => void; onCancelEdit: () => void }) {
  const [side, setSide] = useState<OrderSide>("BUY"); const [orderType, setOrderType] = useState<OrderType>("LOC"); const [label, setLabel] = useState<OrderLabel>("STAR_BUY"); const [filledPrice, setFilledPrice] = useState(0); const [filledQuantity, setFilledQuantity] = useState(0); const [fee, setFee] = useState(0); const [date, setDate] = useState(todayIso());
  useEffect(() => { if (!editingTrade) return; setSide(editingTrade.side); setOrderType(editingTrade.orderType); setLabel(editingTrade.label); setFilledPrice(editingTrade.filledPrice); setFilledQuantity(editingTrade.filledQuantity); setFee(editingTrade.fee); setDate(editingTrade.date); }, [editingTrade]);
  function resetForm() { setFilledPrice(0); setFilledQuantity(0); setFee(0); onCancelEdit(); }
  function submit() { if (filledPrice <= 0 || filledQuantity <= 0) return; const execution: TradeExecution = { id: editingTrade?.id ?? `trade-${Date.now()}`, date, cycleId, symbol: config.symbol, side, orderType, label, filledPrice, filledQuantity, totalAmount: roundTo(filledPrice * filledQuantity), fee }; editingTrade ? onUpdate(execution) : onAdd(execution); resetForm(); }
  const field = "mt-2 w-full rounded-md border border-ink/15 px-3 py-3";
  return <section className="rounded-md border border-ink/10 bg-white p-4"><h2 className="text-lg font-black">{editingTrade ? "체결 기록 수정" : "실제 체결 입력"}</h2><p className="mt-1 text-xs leading-5 text-ink/55">증권사 체결 내역의 가격과 수량을 그대로 적으면 현금·수량·평단이 갱신됩니다.</p><div className="mt-4 grid gap-4 sm:grid-cols-2">
    <label><span className="text-sm font-bold">체결일</span><input className={field} onChange={(e) => setDate(e.target.value)} type="date" value={date} /></label>
    <label><span className="text-sm font-bold">매수/매도</span><select className={field} onChange={(e) => setSide(e.target.value as OrderSide)} value={side}><option value="BUY">매수</option><option value="SELL">매도</option></select></label>
    <label><span className="text-sm font-bold">주문 유형</span><select className={field} onChange={(e) => setOrderType(e.target.value as OrderType)} value={orderType}><option>LOC</option><option>LIMIT</option><option>MOC</option></select></label>
    <label><span className="text-sm font-bold">주문 구분</span><select className={field} onChange={(e) => setLabel(e.target.value as OrderLabel)} value={label}>{labels.map((item) => <option key={item} value={item}>{labelToText(item)}</option>)}</select></label>
    <label><span className="text-sm font-bold">실제 체결가</span><input className={field} min="0" onChange={(e) => setFilledPrice(nonNegativeNumber(e.target.value))} step="0.01" type="number" value={filledPrice} /></label>
    <label><span className="text-sm font-bold">실제 체결 수량</span><input className={field} min="0" onChange={(e) => setFilledQuantity(nonNegativeNumber(e.target.value))} step="0.0001" type="number" value={filledQuantity} /></label>
    <label className="sm:col-span-2"><span className="text-sm font-bold">수수료</span><input className={field} min="0" onChange={(e) => setFee(nonNegativeNumber(e.target.value))} step="0.01" type="number" value={fee} /></label>
  </div><div className="mt-4 grid gap-3 sm:grid-cols-2"><button className="rounded-md bg-ink px-4 py-3 font-bold text-white" onClick={submit} type="button">{editingTrade ? "수정 저장" : "체결 기록 추가"}</button>{editingTrade ? <button className="rounded-md bg-paper px-4 py-3 font-bold" onClick={resetForm} type="button">수정 취소</button> : null}</div></section>;
}

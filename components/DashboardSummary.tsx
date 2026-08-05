"use client";

import type { PositionState, StrategyConfig, TradeExecution } from "@/types/strategy";
import { calculateOneBuyAmount, calculateReverseBuyAmount, calculateReverseStarPrice, calculateStarPercent, calculateStarPrice, calculateTargetSellPrice } from "@/lib/strategy";
import { formatMoney } from "@/lib/utils/money";
import { formatQuantity } from "@/lib/utils/format";

function Stat({ label, value, helper, accent = false }: { label: string; value: string; helper: string; accent?: boolean }) {
  return (
    <div className={`rounded-md border p-4 ${accent ? "border-mint bg-mint/10" : "border-ink/10 bg-white"}`}>
      <p className="text-xs font-bold text-ink/55">{label}</p>
      <p className="mt-2 text-2xl font-black text-ink">{value}</p>
      <p className="mt-2 text-xs leading-5 text-ink/60">{helper}</p>
    </div>
  );
}

export function DashboardSummary({ config, position, trades }: { config: StrategyConfig; position: PositionState; trades: TradeExecution[] }) {
  const oneBuyAmount = calculateOneBuyAmount(position.cashBalance, config.splitCount, position.tValue);
  const starPercent = calculateStarPercent(position.tValue);
  const starPrice = calculateStarPrice(position.averagePrice, starPercent);
  const reverseStar = calculateReverseStarPrice(position.recentClosingPrices);
  const targetSellPrice = calculateTargetSellPrice(position.averagePrice, config.targetProfitRate);
  const totalBuyAmount = trades
    .filter((trade) => trade.cycleId === position.cycleId && trade.side === "BUY")
    .reduce((sum, trade) => sum + trade.totalAmount, 0);

  return (
    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Stat accent label="지금까지 매수한 금액" value={formatMoney(totalBuyAmount)} helper="현재 사이클의 매수 체결액 합계 · 수수료 제외" />
      {position.mode === "NORMAL" ? (
        <Stat accent label="오늘 1회 매수금" value={formatMoney(oneBuyAmount)} helper={`남은 현금 ÷ (40 - ${position.tValue})`} />
      ) : (
        <Stat accent label="오늘 리버스 매수 기준" value={formatMoney(calculateReverseBuyAmount(position.cashBalance))} helper="현재 잔금의 1/4" />
      )}
      <Stat label="보유 수량" value={`${formatQuantity(position.shares)}주`} helper={`평단 ${formatMoney(position.averagePrice)}`} />
      <Stat accent label="현재 T" value={`${position.tValue.toLocaleString("ko-KR", { maximumFractionDigits: 8 })}`} helper="체결된 매수·매도로만 바뀝니다." />
      <Stat label="현재 모드" value={position.mode === "NORMAL" ? (position.tValue < 20 ? "전반전" : "후반전") : "리버스"} helper={position.mode === "NORMAL" ? "T 20부터 후반전입니다." : `${position.reverseDayIndex}일차`} />
      <Stat label="남은 현금" value={formatMoney(position.cashBalance)} helper="이 종목 전용 잔금입니다." />
      {position.mode === "NORMAL" ? (
        <>
          <Stat label="별%" value={`${starPercent}%`} helper="15 - 0.75 × T" />
          <Stat label="별지점" value={formatMoney(starPrice)} helper={`매수가는 ${formatMoney(Math.max(0, starPrice - 0.01))}`} />
          <Stat label="3/4 목표가" value={formatMoney(targetSellPrice)} helper="평단 × 1.15" />
        </>
      ) : (
        <>
          <Stat accent label="리버스 별지점" value={reverseStar ? formatMoney(reverseStar) : "종가 5개 필요"} helper="직전 5거래일 종가 평균" />
          <Stat label="복귀 기준" value={formatMoney(position.averagePrice * 0.85)} helper="종가가 이 가격보다 높으면 다음 날 일반모드" />
        </>
      )}
    </section>
  );
}

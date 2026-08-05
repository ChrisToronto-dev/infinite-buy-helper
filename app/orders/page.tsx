"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { DailyOrdersList } from "@/components/DailyOrdersList";
import { Disclaimer } from "@/components/Disclaimer";
import { WarningCard } from "@/components/WarningCard";
import { useInfiniteBuyApp } from "@/components/useInfiniteBuyApp";
import { shouldReturnToNormalMode } from "@/lib/strategy";

export default function OrdersPage() {
  const { ready, position, generatedOrders, referencePrice, setReferencePrice, setClosingPrices, returnToNormalMode } = useInfiniteBuyApp();
  const [closeText, setCloseText] = useState("");
  const [currentClose, setCurrentClose] = useState(0);

  useEffect(() => setCloseText(position.recentClosingPrices.join(", ")), [position.recentClosingPrices]);
  if (!ready) return <AppShell><p className="text-sm text-ink/60">저장된 데이터를 불러오는 중...</p></AppShell>;

  function applyCloses() { setClosingPrices(closeText.split(",").map(Number).filter((value) => Number.isFinite(value) && value > 0)); }

  return (
    <AppShell>
      <div className="space-y-5">
        <div><p className="text-sm font-bold text-steel">1. 주문 전</p><h2 className="mt-1 text-2xl font-black">오늘 넣을 주문</h2><p className="mt-2 text-sm leading-6 text-ink/65">V4.0 공식에 따라 계산된 목표 금액을 기준으로 주문하세요. 수량은 해당 가격으로 환산한 참고값입니다.</p></div>
        {position.mode === "REVERSE" ? <WarningCard reverseDayIndex={position.reverseDayIndex} /> : null}

        {position.shares === 0 && position.averagePrice === 0 && position.mode === "NORMAL" ? (
          <section className="rounded-md border border-steel bg-white p-4">
            <label className="text-sm font-bold">전일 종가</label><p className="mt-1 text-xs leading-5 text-ink/60">최초 LOC 큰수 매수가를 전일 종가의 110%로 계산합니다.</p>
            <input className="mt-3 w-full rounded-md border border-ink/15 px-3 py-3" min="0" onChange={(event) => setReferencePrice(Number(event.target.value))} placeholder="예: 70.00" step="0.01" type="number" value={referencePrice || ""} />
          </section>
        ) : null}

        {position.mode === "REVERSE" ? (
          <section className="rounded-md border border-steel bg-white p-4">
            <label className="text-sm font-bold">직전 5거래일 종가</label><p className="mt-1 text-xs leading-5 text-ink/60">오래된 날짜부터 쉼표로 5개를 입력하세요.</p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row"><input className="min-w-0 flex-1 rounded-md border border-ink/15 px-3 py-3" onChange={(event) => setCloseText(event.target.value)} placeholder="60, 61, 62, 63, 64" value={closeText} /><button className="rounded-md bg-steel px-4 py-3 font-bold text-white" onClick={applyCloses} type="button">종가 적용</button></div>
          </section>
        ) : null}

        <DailyOrdersList orders={generatedOrders} />

        <section className="rounded-md border border-ink/10 bg-white p-4">
          <p className="text-sm font-bold text-steel">2. 주문 후</p><h2 className="mt-1 text-lg font-black">실제 체결 기록</h2><p className="mt-2 text-sm leading-6 text-ink/65">장 마감 후 체결된 거래의 가격과 수량을 기록하세요. 저장 즉시 T·현금·보유수량·평단이 함께 갱신됩니다.</p>
          <Link className="mt-4 block rounded-md bg-mint px-4 py-3 text-center font-bold text-white" href="/trades">실제 체결 기록 입력하기</Link>
        </section>
        {position.mode === "REVERSE" ? <section className="rounded-md border border-ink/10 bg-white p-4"><p className="text-sm font-bold text-steel">3. 일반모드 복귀 확인</p><h2 className="mt-1 text-lg font-black">오늘 종가가 {position.averagePrice > 0 ? `$${(position.averagePrice * 0.85).toFixed(2)}` : "복귀 기준"}보다 높은가요?</h2><p className="mt-2 text-xs leading-5 text-ink/55">높으면 다음 거래일부터 리버스의 T와 잔금을 이어받아 일반모드로 돌아갑니다.</p><div className="mt-3 flex flex-col gap-2 sm:flex-row"><input className="min-w-0 flex-1 rounded-md border border-ink/15 px-3 py-3" min="0" onChange={(event) => setCurrentClose(Number(event.target.value))} placeholder="오늘 종가" step="0.01" type="number" value={currentClose || ""} /><button className="rounded-md bg-ink px-4 py-3 font-bold text-white disabled:opacity-40" disabled={!shouldReturnToNormalMode(currentClose, position.averagePrice)} onClick={returnToNormalMode} type="button">다음 날 일반모드로 복귀</button></div></section> : null}
        <Disclaimer />
      </div>
    </AppShell>
  );
}

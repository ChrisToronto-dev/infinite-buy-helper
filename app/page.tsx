"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { DashboardSummary } from "@/components/DashboardSummary";
import { Disclaimer } from "@/components/Disclaimer";
import { WarningCard } from "@/components/WarningCard";
import { useInfiniteBuyApp } from "@/components/useInfiniteBuyApp";

export default function DashboardPage() {
  const { ready, config, position, trades } = useInfiniteBuyApp();
  if (!ready) return <AppShell><p className="text-sm text-ink/60">저장된 데이터를 불러오는 중...</p></AppShell>;

  const steps = position.mode === "NORMAL"
    ? ["현재 잔금·수량·평단·T를 확인합니다.", "오늘 주문에서 계산된 주문을 증권사에 직접 입력합니다.", "장 마감 후 체결된 주문을 체크하고 실제 체결가는 거래 기록에 남깁니다."]
    : ["직전 5거래일 종가를 입력해 리버스 별지점을 계산합니다.", position.reverseDayIndex <= 1 ? "첫날은 매수하지 않고 1/20 MOC 매도만 확인합니다." : "종가가 별지점 위면 1/20 매도, 아래면 잔금 1/4 매수를 확인합니다.", "종가가 평단의 85%를 넘으면 다음 거래일부터 일반모드로 복귀합니다."];

  return (
    <AppShell>
      <div className="space-y-5">
        <section className="bg-ink px-5 py-6 text-white sm:px-6">
          <p className="text-sm font-semibold text-white/65">오늘의 실행 화면</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div><h2 className="text-2xl font-black">{position.mode === "NORMAL" ? "일반모드" : "리버스모드"}</h2><p className="mt-2 text-sm text-white/70">TQQQ 40분할 · 원금과 잔금은 이 사이클에만 사용</p></div>
            <Link className="rounded-md bg-mint px-4 py-3 text-sm font-bold text-white" href="/orders">오늘 주문 확인</Link>
          </div>
        </section>

        {position.mode === "REVERSE" ? <WarningCard reverseDayIndex={position.reverseDayIndex} /> : null}
        <DashboardSummary config={config} position={position} trades={trades} />

        <section className="border-y border-ink/10 bg-white py-5">
          <h2 className="px-4 text-lg font-black">오늘 따라 할 순서</h2>
          <ol className="mt-4 space-y-0">
            {steps.map((step, index) => <li className="flex gap-4 border-t border-ink/10 px-4 py-4 first:border-t-0" key={step}><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-black text-white">{index + 1}</span><p className="pt-1 text-sm leading-6 text-ink/75">{step}</p></li>)}
          </ol>
        </section>
        <Disclaimer />
      </div>
    </AppShell>
  );
}

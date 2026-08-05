"use client";

import type { PositionState, StrategyConfig } from "@/types/strategy";
import { nonNegativeNumber } from "@/lib/utils/number";

function NumberField({ label, help, value, onChange, step = "0.01" }: { label: string; help?: string; value: number; onChange: (value: number) => void; step?: string }) {
  return <label className="block"><span className="text-sm font-bold text-ink/70">{label}</span>{help ? <span className="mt-1 block text-xs text-ink/50">{help}</span> : null}<input className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-3 text-base outline-none focus:border-steel" min="0" onChange={(event) => onChange(nonNegativeNumber(event.target.value))} step={step} type="number" value={value} /></label>;
}

export function SettingsForm({ config, position, onConfigChange, onPositionChange, onResetCycle, onResetAll }: { config: StrategyConfig; position: PositionState; onConfigChange: (config: StrategyConfig) => void; onPositionChange: (position: PositionState) => void; onResetCycle: () => void; onResetAll: () => void }) {
  return (
    <div className="space-y-5">
      <section className="rounded-md border border-ink/10 bg-white p-4">
        <h2 className="text-lg font-black">전략 기준</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-md bg-paper p-3"><p className="text-xs text-ink/55">종목</p><p className="mt-1 font-black">TQQQ</p></div>
          <div className="rounded-md bg-paper p-3"><p className="text-xs text-ink/55">분할</p><p className="mt-1 font-black">40분할</p></div>
          <div className="rounded-md bg-paper p-3"><p className="text-xs text-ink/55">목표 매도</p><p className="mt-1 font-black">평단 +15%</p></div>
        </div>
        <div className="mt-4"><NumberField label="시작 원금 (USD)" help="새 사이클 초기화 시 기준 금액" onChange={(totalCapital) => onConfigChange({ ...config, totalCapital })} value={config.totalCapital} /></div>
        <p className="mt-3 rounded-md bg-mint/10 p-3 text-xs leading-5 text-ink/65">매수는 금액 기준입니다. 일일 매수금을 고정하지 않고 매일 남은 현금 ÷ (40 - T)로 다시 계산합니다.</p>
      </section>

      <section className="rounded-md border border-ink/10 bg-white p-4">
        <h2 className="text-lg font-black">현재 계좌 상태</h2><p className="mt-1 text-xs leading-5 text-ink/55">증권사 잔고와 맞춰 입력하세요. 이 값은 이 기기의 브라우저에만 저장됩니다.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField label="남은 현금 (USD)" onChange={(cashBalance) => onPositionChange({ ...position, cashBalance })} value={position.cashBalance} />
          <NumberField label="보유 수량" onChange={(shares) => onPositionChange({ ...position, shares })} step="0.0001" value={position.shares} />
          <NumberField label="현재 평단" onChange={(averagePrice) => onPositionChange({ ...position, averagePrice })} value={position.averagePrice} />
          <div className="rounded-md bg-paper p-3"><p className="text-sm font-bold text-ink/70">현재 T</p><p className="mt-2 text-xl font-black">{position.tValue.toLocaleString("ko-KR", { maximumFractionDigits: 8 })}</p><p className="mt-1 text-xs text-ink/50">현재 사이클의 거래 기록으로 자동 계산</p></div>
          <label className="block"><span className="text-sm font-bold text-ink/70">모드</span><select className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-3" onChange={(event) => onPositionChange({ ...position, mode: event.target.value as PositionState["mode"], reverseDayIndex: event.target.value === "REVERSE" ? Math.max(1, position.reverseDayIndex) : 0 })} value={position.mode}><option value="NORMAL">일반모드</option><option value="REVERSE">리버스모드</option></select></label>
          {position.mode === "REVERSE" ? <NumberField label="리버스 진행 일차" onChange={(reverseDayIndex) => onPositionChange({ ...position, reverseDayIndex: Math.max(1, reverseDayIndex) })} step="1" value={position.reverseDayIndex} /> : null}
          <label className="block sm:col-span-2"><span className="text-sm font-bold text-ink/70">사이클 시작일</span><input className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-3" onChange={(event) => onPositionChange({ ...position, cycleStartDate: event.target.value })} type="date" value={position.cycleStartDate} /></label>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2"><button className="rounded-md bg-steel px-4 py-3 font-bold text-white" onClick={onResetCycle} type="button">현재 잔금으로 새 사이클</button><button className="rounded-md bg-coral px-4 py-3 font-bold text-white" onClick={onResetAll} type="button">모든 로컬 데이터 초기화</button></section>
    </div>
  );
}

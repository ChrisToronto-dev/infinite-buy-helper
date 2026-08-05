"use client";

import { AppShell } from "@/components/AppShell";
import { Disclaimer } from "@/components/Disclaimer";
import { SettingsForm } from "@/components/SettingsForm";
import { useInfiniteBuyApp } from "@/components/useInfiniteBuyApp";

export default function SettingsPage() {
  const {
    ready,
    config,
    position,
    persistConfig,
    persistPosition,
    resetCycle,
    resetEverything,
  } = useInfiniteBuyApp();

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
          <h2 className="text-2xl font-black">설정</h2>
          <p className="mt-2 text-sm text-ink/65">
            TQQQ 40분할 V4.0 기준입니다. 다른 종목의 원금과 섞지 마세요.
          </p>
        </div>
        <SettingsForm
          config={config}
          onConfigChange={persistConfig}
          onPositionChange={persistPosition}
          onResetAll={resetEverything}
          onResetCycle={() => resetCycle(true)}
          position={position}
        />
        <Disclaimer />
      </div>
    </AppShell>
  );
}

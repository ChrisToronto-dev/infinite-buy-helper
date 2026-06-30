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
        <p className="text-sm text-ink/60">Loading saved data...</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h2 className="text-2xl font-black">Settings</h2>
          <p className="mt-2 text-sm text-ink/65">
            Keep the MVP focused on TQQQ, 40 splits, and manual LocalStorage state.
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

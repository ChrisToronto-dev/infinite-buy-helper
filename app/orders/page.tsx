"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { DailyOrdersList } from "@/components/DailyOrdersList";
import { Disclaimer } from "@/components/Disclaimer";
import { WarningCard } from "@/components/WarningCard";
import { useInfiniteBuyApp } from "@/components/useInfiniteBuyApp";

export default function OrdersPage() {
  const {
    ready,
    position,
    generatedOrders,
    referencePrice,
    setReferencePrice,
    saveTodayOrders,
    recordDailyResult,
  } = useInfiniteBuyApp();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  if (!ready) {
    return (
      <AppShell>
        <p className="text-sm text-ink/60">Loading saved data...</p>
      </AppShell>
    );
  }

  function toggle(id: string) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h2 className="text-2xl font-black">Today&apos;s generated orders</h2>
          <p className="mt-2 text-sm text-ink/65">
            T value update is based on MVP simplified rules. Please review unusual mixed-fill cases manually.
          </p>
        </div>

        {position.mode === "REVERSE_WARNING" ? <WarningCard /> : null}

        {position.shares === 0 && position.averagePrice === 0 ? (
          <section className="rounded-md border border-steel bg-white p-4 shadow-soft">
            <h2 className="text-lg font-black">First-buy reference price</h2>
            <input
              className="mt-3 w-full rounded-md border border-ink/15 px-3 py-3"
              min="0"
              onChange={(event) => setReferencePrice(Number(event.target.value))}
              placeholder="Reference price"
              step="0.01"
              type="number"
              value={referencePrice || ""}
            />
          </section>
        ) : null}

        <DailyOrdersList onToggle={toggle} orders={generatedOrders} selectedIds={selectedIds} />

        <div className="grid gap-3 sm:grid-cols-2">
          <button className="rounded-md bg-steel px-4 py-3 font-bold text-white" onClick={() => saveTodayOrders()} type="button">
            Save today&apos;s orders
          </button>
          <button className="rounded-md bg-mint px-4 py-3 font-bold text-white" onClick={() => recordDailyResult(selectedIds)} type="button">
            Record today&apos;s result
          </button>
        </div>

        <Disclaimer />
      </div>
    </AppShell>
  );
}

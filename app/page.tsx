"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { DailyOrdersList } from "@/components/DailyOrdersList";
import { DashboardSummary } from "@/components/DashboardSummary";
import { Disclaimer } from "@/components/Disclaimer";
import { WarningCard } from "@/components/WarningCard";
import { useInfiniteBuyApp } from "@/components/useInfiniteBuyApp";

export default function DashboardPage() {
  const { ready, config, position, generatedOrders, referencePrice, setReferencePrice } = useInfiniteBuyApp();

  if (!ready) {
    return (
      <AppShell>
        <p className="text-sm text-ink/60">Loading saved data...</p>
      </AppShell>
    );
  }

  const isFirstBuy = position.shares === 0 && position.averagePrice === 0;

  return (
    <AppShell>
      <div className="space-y-5">
        <section className="rounded-md bg-ink p-5 text-white">
          <p className="text-sm font-semibold text-white/70">Strategy summary</p>
          <h2 className="mt-1 text-2xl font-black">TQQQ 40-split manual order helper</h2>
          <p className="mt-2 text-sm text-white/75">
            Cycle {position.cycleId.replace("cycle-", "")} started {position.cycleStartDate}. Mode: {position.mode}.
          </p>
        </section>

        {position.mode === "REVERSE_WARNING" ? <WarningCard /> : null}

        {isFirstBuy ? (
          <section className="rounded-md border border-steel bg-white p-4 shadow-soft">
            <h2 className="text-lg font-black">First-buy setup</h2>
            <p className="mt-2 text-sm text-ink/65">
              Enter a reference price or previous close to calculate the first LOC buy at reference price x 1.10.
            </p>
            <input
              className="mt-3 w-full rounded-md border border-ink/15 px-3 py-3 text-base outline-none focus:border-steel"
              min="0"
              onChange={(event) => setReferencePrice(Number(event.target.value))}
              placeholder="Reference price"
              step="0.01"
              type="number"
              value={referencePrice || ""}
            />
          </section>
        ) : null}

        <DashboardSummary config={config} position={position} />

        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-lg font-black">Today&apos;s order summary</h2>
            <Link className="rounded-md bg-ink px-3 py-2 text-sm font-bold text-white" href="/orders">
              Open
            </Link>
          </div>
          <DailyOrdersList orders={generatedOrders} />
        </section>

        <Disclaimer />
      </div>
    </AppShell>
  );
}

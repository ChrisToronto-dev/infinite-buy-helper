import type { DailyOrder } from "@/types/strategy";
import { DailyOrderCard } from "./DailyOrderCard";

export function DailyOrdersList({
  orders,
  selectedIds = [],
  onToggle,
}: {
  orders: DailyOrder[];
  selectedIds?: string[];
  onToggle?: (id: string) => void;
}) {
  const buyOrders = orders.filter((order) => order.side === "BUY");
  const sellOrders = orders.filter((order) => order.side === "SELL");

  if (orders.length === 0) {
    return (
      <div className="rounded-md border border-ink/10 bg-white p-5 text-sm text-ink/65">
        No normal orders generated. Enter a reference price for the first buy, or review reverse warning mode.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 text-sm font-black uppercase text-mint">Buy orders</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {buyOrders.map((order) => (
            <DailyOrderCard
              checked={selectedIds.includes(order.id)}
              key={order.id}
              onToggle={onToggle}
              order={order}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-black uppercase text-coral">Sell orders</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {sellOrders.length ? (
            sellOrders.map((order) => (
              <DailyOrderCard
                checked={selectedIds.includes(order.id)}
                key={order.id}
                onToggle={onToggle}
                order={order}
              />
            ))
          ) : (
            <p className="rounded-md border border-ink/10 bg-white p-4 text-sm text-ink/65">
              No sell orders while shares are zero.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

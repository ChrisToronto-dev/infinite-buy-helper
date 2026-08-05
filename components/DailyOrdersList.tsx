import type { DailyOrder } from "@/types/strategy";
import { DailyOrderCard } from "./DailyOrderCard";

export function DailyOrdersList({
  orders,
}: {
  orders: DailyOrder[];
}) {
  const buyOrders = orders.filter((order) => order.side === "BUY");
  const sellOrders = orders.filter((order) => order.side === "SELL");

  if (orders.length === 0) {
    return (
      <div className="rounded-md border border-ink/10 bg-white p-5 text-sm text-ink/65">
        주문을 계산하려면 필요한 가격을 입력하세요. 리버스모드는 직전 종가 5개가 필요합니다.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 text-sm font-black text-mint">매수 주문</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {buyOrders.map((order) => (
            <DailyOrderCard key={order.id} order={order} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-black text-coral">매도 주문</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {sellOrders.length ? (
            sellOrders.map((order) => (
              <DailyOrderCard key={order.id} order={order} />
            ))
          ) : (
            <p className="rounded-md border border-ink/10 bg-white p-4 text-sm text-ink/65">
              보유 주식이 없어 매도 주문이 없습니다.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

import type { DailyOrder } from "@/types/strategy";
import { labelToText, formatQuantity } from "@/lib/utils/format";
import { formatMoney } from "@/lib/utils/money";
import { OrderStatusBadge } from "./OrderStatusBadge";

export function DailyOrderCard({ order }: { order: DailyOrder }) {
  const isBuy = order.side === "BUY";
  return (
    <article className="rounded-md border border-ink/10 bg-white p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={`text-sm font-bold ${isBuy ? "text-mint" : "text-coral"}`}>{order.orderType} {isBuy ? "매수" : "매도"}</p>
          <h3 className="mt-1 text-lg font-black text-ink">{labelToText(order.label)}</h3>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        {order.targetAmount !== null ? <div className="col-span-2 rounded-md bg-mint/10 p-3"><dt className="text-ink/55">주문할 목표 금액</dt><dd className="mt-1 text-xl font-black">{formatMoney(order.targetAmount)}</dd></div> : null}
        <div><dt className="text-ink/55">기준 가격</dt><dd className="font-bold">{order.limitPrice ? formatMoney(order.limitPrice) : "시장 종가"}</dd></div>
        <div><dt className="text-ink/55">환산 수량</dt><dd className="font-bold">약 {formatQuantity(order.quantity)}주</dd></div>
        {order.side === "SELL" ? <div><dt className="text-ink/55">예상 매도액</dt><dd className="font-bold">{formatMoney(order.estimatedAmount)}</dd></div> : null}
      </dl>
    </article>
  );
}

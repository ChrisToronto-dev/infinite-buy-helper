import type { DailyOrder } from "@/types/strategy";
import { labelToText, formatQuantity } from "@/lib/utils/format";
import { formatMoney } from "@/lib/utils/money";
import { OrderStatusBadge } from "./OrderStatusBadge";

export function DailyOrderCard({
  order,
  checked,
  onToggle,
}: {
  order: DailyOrder;
  checked?: boolean;
  onToggle?: (id: string) => void;
}) {
  const actionText = order.side === "BUY" ? "or lower" : "or higher";

  return (
    <article className="rounded-md border border-ink/10 bg-white p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={`text-sm font-bold ${order.side === "BUY" ? "text-mint" : "text-coral"}`}>
            {order.orderType} {order.side}
          </p>
          <h3 className="mt-1 text-lg font-black text-ink">{labelToText(order.label)}</h3>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-ink/55">Price</dt>
          <dd className="font-bold">{formatMoney(order.limitPrice)} {order.limitPrice ? actionText : ""}</dd>
        </div>
        <div>
          <dt className="text-ink/55">Quantity</dt>
          <dd className="font-bold">{formatQuantity(order.quantity)} shares</dd>
        </div>
        <div>
          <dt className="text-ink/55">Target amount</dt>
          <dd className="font-bold">{formatMoney(order.targetAmount)}</dd>
        </div>
        <div>
          <dt className="text-ink/55">Estimated amount</dt>
          <dd className="font-bold">{formatMoney(order.estimatedAmount)}</dd>
        </div>
        <div>
          <dt className="text-ink/55">Unused amount</dt>
          <dd className="font-bold">{formatMoney(order.unusedAmount)}</dd>
        </div>
      </dl>

      {onToggle ? (
        <label className="mt-4 flex items-center gap-3 rounded-md bg-paper p-3 text-sm font-semibold">
          <input
            className="h-5 w-5 accent-mint"
            checked={checked}
            onChange={() => onToggle(order.id)}
            type="checkbox"
          />
          Mark as filled for T value update
        </label>
      ) : null}
    </article>
  );
}

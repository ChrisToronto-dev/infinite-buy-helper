"use client";

import type { TradeExecution } from "@/types/strategy";
import { labelToText, formatQuantity } from "@/lib/utils/format";
import { formatMoney } from "@/lib/utils/money";

export function TradeHistory({
  trades,
  onDelete,
  onEdit,
}: {
  trades: TradeExecution[];
  onDelete: (id: string) => void;
  onEdit: (trade: TradeExecution) => void;
}) {
  if (trades.length === 0) {
    return (
      <div className="rounded-md border border-ink/10 bg-white p-5 text-sm text-ink/65">
        No trade executions recorded yet.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border border-ink/10 bg-white shadow-soft">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-paper text-xs uppercase text-ink/55">
            <tr>
              <th className="px-3 py-3">Date</th>
              <th className="px-3 py-3">Side</th>
              <th className="px-3 py-3">Label</th>
              <th className="px-3 py-3">Price</th>
              <th className="px-3 py-3">Quantity</th>
              <th className="px-3 py-3">Total</th>
              <th className="px-3 py-3">Fee</th>
              <th className="px-3 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {trades.map((trade) => (
              <tr className="border-t border-ink/10" key={trade.id}>
                <td className="px-3 py-3">{trade.date}</td>
                <td className="px-3 py-3 font-bold">{trade.side}</td>
                <td className="px-3 py-3">{labelToText(trade.label)}</td>
                <td className="px-3 py-3">{formatMoney(trade.filledPrice)}</td>
                <td className="px-3 py-3">{formatQuantity(trade.filledQuantity)}</td>
                <td className="px-3 py-3">{formatMoney(trade.totalAmount)}</td>
                <td className="px-3 py-3">{formatMoney(trade.fee)}</td>
                <td className="space-x-2 px-3 py-3">
                  <button className="rounded-md bg-steel/10 px-3 py-2 font-bold text-steel" onClick={() => onEdit(trade)} type="button">
                    Edit
                  </button>
                  <button className="rounded-md bg-coral/10 px-3 py-2 font-bold text-coral" onClick={() => onDelete(trade.id)} type="button">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

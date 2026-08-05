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
        아직 기록된 체결 내역이 없습니다.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border border-ink/10 bg-white shadow-soft">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-paper text-xs uppercase text-ink/55">
            <tr>
              <th className="px-3 py-3">날짜</th>
              <th className="px-3 py-3">구분</th>
              <th className="px-3 py-3">주문</th>
              <th className="px-3 py-3">체결가</th>
              <th className="px-3 py-3">수량</th>
              <th className="px-3 py-3">금액</th>
              <th className="px-3 py-3">수수료</th>
              <th className="px-3 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {trades.map((trade) => (
              <tr className="border-t border-ink/10" key={trade.id}>
                <td className="px-3 py-3">{trade.date}</td>
                <td className="px-3 py-3 font-bold">{trade.side === "BUY" ? "매수" : "매도"}</td>
                <td className="px-3 py-3">{labelToText(trade.label)}</td>
                <td className="px-3 py-3">{formatMoney(trade.filledPrice)}</td>
                <td className="px-3 py-3">{formatQuantity(trade.filledQuantity)}</td>
                <td className="px-3 py-3">{formatMoney(trade.totalAmount)}</td>
                <td className="px-3 py-3">{formatMoney(trade.fee)}</td>
                <td className="space-x-2 px-3 py-3">
                  <button className="rounded-md bg-steel/10 px-3 py-2 font-bold text-steel" onClick={() => onEdit(trade)} type="button">
                    수정
                  </button>
                  <button className="rounded-md bg-coral/10 px-3 py-2 font-bold text-coral" onClick={() => onDelete(trade.id)} type="button">
                    삭제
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

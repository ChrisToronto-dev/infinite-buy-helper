import type { DailyOrder } from "@/types/strategy";

const styles: Record<DailyOrder["status"], string> = {
  PLANNED: "bg-steel/10 text-steel",
  FILLED: "bg-mint/10 text-mint",
  PARTIAL: "bg-yellow-100 text-yellow-800",
  CANCELLED: "bg-ink/10 text-ink/60",
};

export function OrderStatusBadge({ status }: { status: DailyOrder["status"] }) {
  const labels = { PLANNED: "예정", FILLED: "체결", PARTIAL: "부분 체결", CANCELLED: "취소" };
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-bold ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

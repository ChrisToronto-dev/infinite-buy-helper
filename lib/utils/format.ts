export function formatQuantity(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return Number.isInteger(value) ? String(value) : value.toFixed(4);
}

export function labelToText(value: string): string {
  const labels: Record<string, string> = {
    FIRST_BUY: "최초 매수",
    STAR_BUY: "별지점 매수",
    AVG_BUY: "평단 매수",
    QUARTER_SELL: "쿼터 매도",
    TARGET_SELL: "나머지 3/4 목표 매도",
    REVERSE_BUY: "리버스 잔금 1/4 매수",
    REVERSE_SELL: "리버스 보유량 1/20 매도",
  };
  return labels[value] ?? value.replaceAll("_", " ");
}

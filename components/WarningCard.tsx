export function WarningCard({ reverseDayIndex = 1 }: { reverseDayIndex?: number }) {
  return (
    <section className="rounded-md border border-coral bg-coral/10 p-4 text-coral">
      <p className="text-sm font-semibold">리버스모드 · {reverseDayIndex}일차</p>
      <h2 className="mt-1 text-lg font-bold">일반 매수를 멈추고 잔금과 보유량을 재배분합니다.</h2>
      <p className="mt-2 text-sm">
        첫날은 매수 없이 보유량의 1/20만 MOC 매도합니다. 둘째 날부터 직전 5거래일 종가 평균을 기준으로 판단하며, 외부 자금은 추가하지 않습니다.
      </p>
    </section>
  );
}

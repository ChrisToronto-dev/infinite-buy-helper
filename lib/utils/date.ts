export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function calculateCalendarDayIndex(startDate: string, today = todayIso()): number {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${today}T00:00:00`);
  const diff = end.getTime() - start.getTime();

  if (!Number.isFinite(diff)) return 1;
  return Math.max(1, Math.floor(diff / 86_400_000) + 1);
}

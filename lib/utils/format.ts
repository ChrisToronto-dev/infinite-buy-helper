export function formatQuantity(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return Number.isInteger(value) ? String(value) : value.toFixed(4);
}

export function labelToText(value: string): string {
  return value.replaceAll("_", " ");
}

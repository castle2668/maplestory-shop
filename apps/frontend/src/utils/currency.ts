export function formatCurrency(num: number | string): string {
  return `$${Number(num).toLocaleString('zh-TW', { maximumFractionDigits: 0 })}`
}

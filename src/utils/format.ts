export function formatHkd(amount: number): string {
  return new Intl.NumberFormat('en-HK', {
    style: 'currency',
    currency: 'HKD',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatHubHkd(amount: number | null | undefined) {
  if (amount == null) return '—'
  return `HK$${Math.round(amount).toLocaleString()}`
}

export function formatDate(iso: string): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-HK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

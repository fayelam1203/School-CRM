export function formatQuotationTemplateWhen(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const day = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Hong_Kong',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Hong_Kong',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date)
  return `${day}, ${time}`
}

export const SEED_QUOTATION_TEMPLATE_MASTER = [
  {
    id: 'qt-1',
    name: 'ZERO2 Appointed Service Provider OFF… (English)',
    code: 'ZERO2-ASP-OQ-V1',
    version: 'v1',
    published: true,
    status: 'Active' as const,
    updatedAt: '2024-08-31T13:32:04+08:00',
    updatedBy: 'Elsa Lam',
  },
  {
    id: 'qt-2',
    name: 'ZERO2 Standard Official Quotation',
    code: 'ZERO2-STD-OQ-V2',
    version: 'v2',
    published: true,
    status: 'Active' as const,
    updatedAt: '2024-08-28T09:15:22+08:00',
    updatedBy: 'Elsa Lam',
  },
  {
    id: 'qt-3',
    name: 'Official Quotation PDF — QEF draft',
    code: 'OQ-PDF-QEF',
    version: 'v1.4',
    published: false,
    status: 'Draft' as const,
    updatedAt: '2026-10-22T11:00:00+08:00',
    updatedBy: 'Elsa Lam',
  },
]
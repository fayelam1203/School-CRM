import { ArrowLeft, Clock } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'

export function ReportBackBar() {
  return (
    <div className="mb-3 flex items-center justify-between">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/reports">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Reports
        </Link>
      </Button>
      <span className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs text-slate-500">
        <Clock className="h-3 w-3" />
        Hong Kong Time
      </span>
    </div>
  )
}

export function ReportPeriodBar({
  title,
  description,
  summary,
  children,
}: {
  title: string
  description: string
  summary: string
  children: ReactNode
}) {
  return (
    <div className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-900">{title}</p>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
        <p className="text-xs font-medium text-slate-500">{summary}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

export function ReportMetricCard({
  label,
  value,
  tone = 'primary',
}: {
  label: string
  value: string
  tone?: 'primary' | 'info' | 'success' | 'neutral'
}) {
  const tones = {
    primary: 'border-blue-100 bg-blue-50/60',
    info: 'border-sky-100 bg-sky-50/70',
    success: 'border-emerald-100 bg-emerald-50/70',
    neutral: 'border-slate-200 bg-slate-50',
  }
  return (
    <div className={`rounded-lg border px-3 py-2.5 ${tones[tone]}`}>
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">{value}</p>
    </div>
  )
}

export function ComingSoonNotice({ items }: { items: string[] }) {
  return (
    <div className="mt-4 flex items-start gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">
      <Clock className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <p className="font-medium text-slate-800">Available after launch</p>
        <ul className="mt-1 list-disc pl-5">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

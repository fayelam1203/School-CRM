import type { LucideIcon } from 'lucide-react'
import { cn } from '../../utils/cn'

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'blue',
}: {
  label: string
  value: string
  hint?: string
  icon: LucideIcon
  accent?: 'blue' | 'emerald' | 'amber' | 'rose'
}) {
  const accents = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
          {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
        </div>
        <div className={cn('rounded-lg p-2.5', accents[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  )
}

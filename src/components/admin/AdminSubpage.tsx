import { Clock } from 'lucide-react'
import type { ReactNode } from 'react'
import { AppShell } from '../layout/AppShell'
import { AdminBackLink } from './AdminBackLink'

export function AdminSubpage({
  shellTitle,
  shellDescription,
  title,
  description,
  actions,
  showHkTime = false,
  backLabel,
  children,
}: {
  shellTitle: string
  shellDescription?: string
  title: string
  description?: string
  actions?: ReactNode
  showHkTime?: boolean
  backLabel?: string
  children: ReactNode
}) {
  return (
    <AppShell title={shellTitle} description={shellDescription} actions={<span />}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <AdminBackLink label={backLabel} />
        {showHkTime ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            Hong Kong Time
          </span>
        ) : null}
      </div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h2>
          {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </AppShell>
  )
}

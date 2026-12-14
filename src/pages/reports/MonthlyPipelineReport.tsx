import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  ComingSoonNotice,
  ReportBackBar,
  ReportMetricCard,
  ReportPeriodBar,
} from '../../components/reports/ReportPageChrome'
import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import {
  DEC_2026_KPIS,
  DEC_2026_MILESTONES,
  NOV_2026_KPIS,
  NOV_2026_MILESTONES,
  NOV_2026_STAGE_ROWS,
  type ReportMilestone,
} from '../../data/reportMock'
import { formatHubHkd } from '../../utils/format'
import { formatMonthLabel, hktYearMonth, shiftYearMonth } from '../../utils/hktDate'

const MILESTONE_GROUPS: ReportMilestone['group'][] = [
  'New leads',
  'QEF submissions',
  'QEF approvals',
  'Commercially won',
]

function stageRows(yearMonth: string) {
  if (yearMonth === '2026-11') return NOV_2026_STAGE_ROWS
  if (yearMonth === '2026-12') {
    return NOV_2026_STAGE_ROWS.map((row, i) => ({
      ...row,
      count: Math.max(1, row.count - (i % 2)),
      expected: Math.round(row.expected * 0.92),
      qef: Math.round(row.qef * 0.88),
      confirmed: Math.round(row.confirmed * 0.8),
    }))
  }
  return NOV_2026_STAGE_ROWS.map((row, i) => ({
    ...row,
    count: Math.max(0, row.count - ((i + Number(yearMonth.slice(5))) % 2)),
    expected: Math.round(row.expected * 0.85),
    qef: Math.round(row.qef * 0.8),
    confirmed: Math.round(row.confirmed * 0.7),
  }))
}

function milestonesFor(yearMonth: string) {
  if (yearMonth === '2026-11') return NOV_2026_MILESTONES
  if (yearMonth === '2026-12') return DEC_2026_MILESTONES
  return NOV_2026_MILESTONES.map((row, i) => ({
    ...row,
    id: `${row.id}-${yearMonth}`,
    date: `${yearMonth}-${String(2 + (i % 20)).padStart(2, '0')}`,
  }))
}

export function MonthlyPipelineReport() {
  const thisMonth = hktYearMonth()
  const [period, setPeriod] = useState(thisMonth)

  const rows = useMemo(() => stageRows(period), [period])
  const milestones = useMemo(() => milestonesFor(period), [period])
  const kpis = useMemo(() => {
    if (period === '2026-11') return NOV_2026_KPIS
    if (period === '2026-12') return DEC_2026_KPIS
    return {
      projectsCreated: milestones.filter((m) => m.group === 'New leads').length,
      qefSubmissions: milestones.filter((m) => m.group === 'QEF submissions').length,
      qefApprovals: milestones.filter((m) => m.group === 'QEF approvals').length,
      commerciallyWon: milestones.filter((m) => m.group === 'Commercially won').length,
    }
  }, [period, milestones])

  return (
    <AppShell
      title="Monthly Pipeline"
      description="Project status snapshot and monthly QEF/commercial milestones."
      actions={<span />}
    >
      <ReportBackBar />

      <ReportPeriodBar
        title="Reporting period"
        description="Choose the month shown in this pipeline summary"
        summary={formatMonthLabel(period)}
      >
        <Button
          variant="outline"
          size="sm"
          aria-label="Previous month"
          onClick={() => setPeriod((p) => shiftYearMonth(p, -1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-[160px] text-center text-sm font-medium text-slate-900">
          {formatMonthLabel(period)}
        </div>
        <Button
          variant="outline"
          size="sm"
          aria-label="Next month"
          onClick={() => setPeriod((p) => shiftYearMonth(p, 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={() => setPeriod(thisMonth)}>
          This month
        </Button>
      </ReportPeriodBar>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <ReportMetricCard label="Projects created" value={String(kpis.projectsCreated)} tone="primary" />
        <ReportMetricCard label="QEF submissions" value={String(kpis.qefSubmissions)} tone="info" />
        <ReportMetricCard label="QEF approvals" value={String(kpis.qefApprovals)} tone="success" />
        <ReportMetricCard label="Commercially won" value={String(kpis.commerciallyWon)} tone="success" />
      </div>

      <Card className="mt-4">
        <CardHeader title="Project status summary" description="Current active pipeline snapshot" />
        <CardBody className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">Stage</th>
                <th className="px-4 py-2 text-right font-medium">Count</th>
                <th className="px-4 py-2 text-right font-medium">Expected</th>
                <th className="px-4 py-2 text-right font-medium">QEF</th>
                <th className="px-4 py-2 text-right font-medium">Confirmed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                    No opportunities.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.stage}>
                    <td className="px-4 py-2 font-medium text-slate-900">{row.stage}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-slate-700">{row.count}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{formatHubHkd(row.expected)}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{formatHubHkd(row.qef)}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{formatHubHkd(row.confirmed)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader
          title="Milestones this month"
          description="Lead, QEF, and commercial dates in the selected month"
        />
        <CardBody>
          {MILESTONE_GROUPS.map((group) => {
            const items = milestones.filter((m) => m.group === group)
            if (items.length === 0) return null
            return (
              <section key={group} className="mb-4 last:mb-0">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {group}
                </p>
                <ul className="divide-y divide-slate-100 text-sm">
                  {items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-slate-900">{item.title}</p>
                        <p className="truncate text-xs text-slate-500">
                          {item.school} · {item.pic || 'Unassigned'}
                        </p>
                      </div>
                      <p className="shrink-0 text-xs tabular-nums text-slate-500">{item.date}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </CardBody>
      </Card>

      <ComingSoonNotice
        items={['Month-over-month movement chart', 'Stage transition sankey', 'PDF export']}
      />
    </AppShell>
  )
}

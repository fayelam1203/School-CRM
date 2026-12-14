import { CheckCircle2, ChevronLeft, ChevronRight, FolderPlus, Stamp, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ReportsBackLink } from '../../components/reports/ReportsBackLink'
import { AppShell } from '../../components/layout/AppShell'
import { Badge, stageBadgeTone } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { KpiCard } from '../../components/ui/KpiCard'
import {
  NOV_2026_KPIS,
  NOV_2026_MILESTONES,
  NOV_2026_STAGE_ROWS,
  type ReportMilestone,
} from '../../data/reportMock'
import { formatHkd } from '../../utils/format'
import { formatMonthLabel, hktYearMonth, monthBounds, shiftYearMonth } from '../../utils/hktDate'

const MILESTONE_GROUPS: ReportMilestone['group'][] = [
  'NEW LEADS',
  'QEF SUBMISSIONS',
  'QEF APPROVALS',
  'COMMERCIALLY WON',
]

function scaleKpis(yearMonth: string) {
  if (yearMonth === '2026-11') return NOV_2026_KPIS
  const n = Number(yearMonth.slice(5, 7))
  return {
    projectsCreated: 4 + (n % 4),
    qefSubmissions: 1 + (n % 3),
    qefApprovals: n % 3,
    commerciallyWon: 1 + (n % 2),
  }
}

function stageRows(yearMonth: string) {
  if (yearMonth === '2026-11') return NOV_2026_STAGE_ROWS
  return NOV_2026_STAGE_ROWS.map((row, i) => ({
    ...row,
    count: Math.max(0, row.count - ((i + Number(yearMonth.slice(5))) % 2)),
    expected: Math.round(row.expected * 0.85),
    qef: Math.round(row.qef * 0.8),
    confirmed: Math.round(row.confirmed * 0.7),
  }))
}

function milestonesFor(yearMonth: string) {
  const { start, end } = monthBounds(yearMonth)
  if (yearMonth === '2026-11') return NOV_2026_MILESTONES
  return NOV_2026_MILESTONES.map((row, i) => ({
    ...row,
    id: `${row.id}-${yearMonth}`,
    date: `${yearMonth}-${String(2 + (i % 20)).padStart(2, '0')}`,
  })).filter((row) => row.date >= start && row.date <= end)
}

export function MonthlyPipelineReport() {
  const thisMonth = hktYearMonth()
  const [period, setPeriod] = useState('2026-11')

  const kpis = useMemo(() => scaleKpis(period), [period])
  const rows = useMemo(() => stageRows(period), [period])
  const milestones = useMemo(() => milestonesFor(period), [period])
  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, row) => ({
          count: acc.count + row.count,
          expected: acc.expected + row.expected,
          qef: acc.qef + row.qef,
          confirmed: acc.confirmed + row.confirmed,
        }),
        { count: 0, expected: 0, qef: 0, confirmed: 0 },
      ),
    [rows],
  )

  return (
    <AppShell
      title="Monthly Pipeline Movement"
      description="Projects created, QEF movement, and commercially won deals for the selected month."
      actions={<span />}
    >
      <div className="space-y-5">
        <ReportsBackLink />

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              aria-label="Previous month"
              onClick={() => setPeriod((p) => shiftYearMonth(p, -1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <p className="min-w-[7.5rem] text-center text-sm font-semibold text-slate-900">
              {formatMonthLabel(period)}
            </p>
            <Button
              variant="outline"
              size="sm"
              aria-label="Next month"
              onClick={() => setPeriod((p) => shiftYearMonth(p, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Button variant="outline" size="sm" onClick={() => setPeriod(thisMonth)}>
            This month
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Projects created"
            value={String(kpis.projectsCreated)}
            hint={formatMonthLabel(period)}
            icon={FolderPlus}
            accent="blue"
          />
          <KpiCard
            label="QEF submissions"
            value={String(kpis.qefSubmissions)}
            hint="Applications lodged this month"
            icon={Stamp}
            accent="amber"
          />
          <KpiCard
            label="QEF approvals"
            value={String(kpis.qefApprovals)}
            hint="EDB / QEF approvals recorded"
            icon={CheckCircle2}
            accent="emerald"
          />
          <KpiCard
            label="Commercially won"
            value={String(kpis.commerciallyWon)}
            hint="Deals confirmed this month"
            icon={Trophy}
            accent="rose"
          />
        </div>

        <Card>
          <CardHeader
            title="Project status summary"
            description={`${formatMonthLabel(period)} · Stage, Count, Expected, QEF, Confirmed`}
          />
          <CardBody className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Stage</th>
                  <th className="px-4 py-2 font-medium">Count</th>
                  <th className="px-4 py-2 font-medium">Expected</th>
                  <th className="px-4 py-2 font-medium">QEF</th>
                  <th className="px-4 py-2 font-medium">Confirmed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr key={row.stage}>
                    <td className="px-4 py-2">
                      <Badge tone={stageBadgeTone(row.stage)}>{row.stage}</Badge>
                    </td>
                    <td className="px-4 py-2 text-slate-700">{row.count}</td>
                    <td className="px-4 py-2 font-medium text-slate-800">{formatHkd(row.expected)}</td>
                    <td className="px-4 py-2 text-slate-700">{formatHkd(row.qef)}</td>
                    <td className="px-4 py-2 font-medium text-slate-800">
                      {formatHkd(row.confirmed)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-900">
                  <td className="px-4 py-2">Total</td>
                  <td className="px-4 py-2">{totals.count}</td>
                  <td className="px-4 py-2">{formatHkd(totals.expected)}</td>
                  <td className="px-4 py-2">{formatHkd(totals.qef)}</td>
                  <td className="px-4 py-2">{formatHkd(totals.confirmed)}</td>
                </tr>
              </tfoot>
            </table>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Milestones this month"
            description={`Movement recorded in ${formatMonthLabel(period)}`}
          />
          <CardBody className="space-y-5">
            {MILESTONE_GROUPS.map((group) => {
              const items = milestones.filter((m) => m.group === group)
              return (
                <section key={group}>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {group}
                  </p>
                  {items.length === 0 ? (
                    <p className="text-sm text-slate-500">No {group.toLowerCase()} this month.</p>
                  ) : (
                    <ul className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-100">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900">{item.title}</p>
                            <p className="text-xs text-slate-500">
                              {item.school} · {item.pic}
                            </p>
                          </div>
                          <p className="shrink-0 text-xs text-slate-500">{item.date}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )
            })}
          </CardBody>
        </Card>
      </div>
    </AppShell>
  )
}

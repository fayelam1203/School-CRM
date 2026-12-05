import { useMemo, useState } from 'react'
import { AppShell } from '../components/layout/AppShell'
import { Badge, stageBadgeTone } from '../components/ui/Badge'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { useData } from '../context/DataContext'
import { PIPELINE_STAGES, type PipelineStage } from '../types'
import { formatDate, formatHkd } from '../utils/format'

type ReportTab = 'weekly' | 'monthly' | 'pic'

function startOfWeek(d: Date) {
  const copy = new Date(d)
  const day = copy.getDay()
  copy.setDate(copy.getDate() - day)
  copy.setHours(0, 0, 0, 0)
  return copy
}

function iso(d: Date) {
  return d.toISOString().slice(0, 10)
}

function BarChart({
  items,
  valueLabel,
}: {
  items: Array<{ label: string; value: number; hint?: string }>
  valueLabel: (n: number) => string
}) {
  const max = Math.max(1, ...items.map((i) => i.value))
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.label}>
          <div className="mb-1 flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-medium text-slate-700">{item.label}</span>
            <span className="shrink-0 text-slate-500">
              {valueLabel(item.value)}
              {item.hint ? ` · ${item.hint}` : ''}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600"
              style={{ width: `${Math.round((item.value / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export function Reports() {
  const { projects, clients, quotations, invoices, calendarEvents } = useData()
  const [tab, setTab] = useState<ReportTab>('weekly')

  const live = useMemo(() => projects.filter((p) => !p.isDraft), [projects])
  const drafts = useMemo(() => projects.filter((p) => p.isDraft), [projects])

  const weekly = useMemo(() => {
    const today = new Date()
    const weekStart = startOfWeek(today)
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart)
      d.setDate(weekStart.getDate() + i)
      return iso(d)
    })

    const followUps = live.filter((p) => {
      const deadline = p.followUpDeadline
      return deadline >= days[0] && deadline <= days[6]
    })

    const events = calendarEvents.filter(
      (e) => e.date >= days[0] && e.date <= days[6],
    )

    const quotesTouched = quotations.filter((q) => {
      const issue = q.issueDate
      const snap = q.snapshots[0]?.snapshotAt?.slice(0, 10)
      return (
        (issue >= days[0] && issue <= days[6]) ||
        (snap && snap >= days[0] && snap <= days[6])
      )
    })

    const invoicesDue = invoices.filter(
      (inv) => inv.dueDate >= days[0] && inv.dueDate <= days[6],
    )

    const activityByDay = days.map((day) => {
      const follow = followUps.filter((p) => p.followUpDeadline === day).length
      const ev = events.filter((e) => e.date === day).length
      const inv = invoicesDue.filter((i) => i.dueDate === day).length
      return {
        label: new Date(`${day}T00:00:00`).toLocaleDateString('en-HK', {
          weekday: 'short',
          day: 'numeric',
        }),
        value: follow + ev + inv,
        hint: `${follow} FU · ${ev} evt · ${inv} inv`,
      }
    })

    return {
      days,
      followUps,
      events,
      quotesTouched,
      invoicesDue,
      activityByDay,
    }
  }, [live, calendarEvents, quotations, invoices])

  const monthly = useMemo(() => {
    const byStage = PIPELINE_STAGES.map((stage) => ({
      stage,
      count: live.filter((p) => p.currentStage === stage).length,
      value: live
        .filter((p) => p.currentStage === stage)
        .reduce((s, p) => s + p.expectedRevenueHkd, 0),
    })).filter((r) => r.count > 0)

    const byMonth = [...live]
      .reduce<Record<string, { count: number; value: number }>>((acc, p) => {
        const key = p.leadDate.slice(0, 7)
        if (!acc[key]) acc[key] = { count: 0, value: 0 }
        acc[key].count += 1
        acc[key].value += p.expectedRevenueHkd
        return acc
      }, {})

    const monthRows = Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, row]) => ({
        label,
        value: row.value,
        hint: `${row.count} deals`,
      }))

    const totalValue = live.reduce((s, p) => s + p.expectedRevenueHkd, 0)
    const draftValue = drafts.reduce((s, p) => s + p.expectedRevenueHkd, 0)

    return { byStage, monthRows, totalValue, draftValue }
  }, [live, drafts])

  const picReport = useMemo(() => {
    const map = new Map<
      string,
      {
        live: number
        draft: number
        revenue: number
        won: number
        overdue: number
      }
    >()

    for (const p of projects) {
      const row = map.get(p.primaryPic) ?? {
        live: 0,
        draft: 0,
        revenue: 0,
        won: 0,
        overdue: 0,
      }
      if (p.isDraft) row.draft += 1
      else {
        row.live += 1
        row.revenue += p.expectedRevenueHkd
        if (p.currentStage.includes('Won') || p.currentStage.includes('Live')) {
          row.won += 1
        }
        const due = new Date(`${p.followUpDeadline}T00:00:00`)
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        if (
          !Number.isNaN(due.getTime()) &&
          due < today &&
          !p.currentStage.includes('Won') &&
          p.currentStage !== 'Lost'
        ) {
          row.overdue += 1
        }
      }
      map.set(p.primaryPic, row)
    }

    const rows = [...map.entries()]
      .map(([pic, stats]) => ({ pic, ...stats }))
      .sort((a, b) => b.revenue - a.revenue)

    return {
      rows,
      chart: rows.map((r) => ({
        label: r.pic,
        value: r.revenue,
        hint: `${r.live} live · ${r.won} won`,
      })),
    }
  }, [projects])

  const tabs: Array<{ id: ReportTab; label: string }> = [
    { id: 'weekly', label: 'Weekly Activity' },
    { id: 'monthly', label: 'Monthly Pipeline' },
    { id: 'pic', label: 'Sales PIC Performance' },
  ]

  return (
    <AppShell
      title="Reports"
      description="Hub for Weekly Activity, Monthly Pipeline, and Sales PIC Performance from mock CRM data"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                tab === t.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Live deals
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{live.length}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Drafts
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{drafts.length}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Clients
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{clients.length}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Calendar events
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {calendarEvents.length}
              </p>
            </CardBody>
          </Card>
        </div>

        {tab === 'weekly' ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="This week activity"
                description={`${weekly.days[0]} → ${weekly.days[6]}`}
              />
              <CardBody>
                <BarChart items={weekly.activityByDay} valueLabel={(n) => `${n} items`} />
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Follow-ups due" description="Live pipeline deadlines this week" />
              <CardBody className="overflow-x-auto p-0">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2 font-medium">Project</th>
                      <th className="px-4 py-2 font-medium">PIC</th>
                      <th className="px-4 py-2 font-medium">Due</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {weekly.followUps.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-4 py-6 text-center text-slate-500">
                          No follow-ups this week.
                        </td>
                      </tr>
                    ) : (
                      weekly.followUps.map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-2 font-medium text-slate-800">{p.name}</td>
                          <td className="px-4 py-2 text-slate-600">{p.primaryPic}</td>
                          <td className="px-4 py-2 text-slate-600">
                            {formatDate(p.followUpDeadline)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Calendar load" description="Operation + tech events this week" />
              <CardBody className="space-y-2">
                {weekly.events.length === 0 ? (
                  <p className="text-sm text-slate-500">No calendar events this week.</p>
                ) : (
                  weekly.events.map((e) => (
                    <div
                      key={e.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">{e.title}</p>
                        <p className="text-xs text-slate-500">
                          {formatDate(e.date)} · {e.kind}
                        </p>
                      </div>
                      <Badge tone="slate">{e.category}</Badge>
                    </div>
                  ))
                )}
              </CardBody>
            </Card>
            <Card>
              <CardHeader
                title="Commercial touchpoints"
                description={`${weekly.quotesTouched.length} quotes · ${weekly.invoicesDue.length} invoices due`}
              />
              <CardBody className="space-y-3 text-sm text-slate-600">
                <p>
                  Quotations issued or revised this week:{' '}
                  <span className="font-semibold text-slate-900">
                    {weekly.quotesTouched.length}
                  </span>
                </p>
                <p>
                  Invoices with due dates this week:{' '}
                  <span className="font-semibold text-slate-900">
                    {weekly.invoicesDue.length}
                  </span>
                </p>
                <ul className="space-y-1">
                  {weekly.invoicesDue.map((inv) => (
                    <li key={inv.id} className="flex justify-between gap-2">
                      <span>{inv.referenceNo}</span>
                      <span>{formatDate(inv.dueDate)}</span>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          </div>
        ) : null}

        {tab === 'monthly' ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Pipeline value by stage"
                description={`Live total ${formatHkd(monthly.totalValue)} · drafts ${formatHkd(monthly.draftValue)}`}
              />
              <CardBody>
                <BarChart
                  items={monthly.byStage.map((r) => ({
                    label: r.stage,
                    value: r.value,
                    hint: `${r.count} deals`,
                  }))}
                  valueLabel={formatHkd}
                />
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Lead intake by month" description="Expected revenue of live deals by lead month" />
              <CardBody>
                {monthly.monthRows.length === 0 ? (
                  <p className="text-sm text-slate-500">No live deals.</p>
                ) : (
                  <BarChart items={monthly.monthRows} valueLabel={formatHkd} />
                )}
              </CardBody>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader title="Stage table" description="Mandatory pipeline stages with counts" />
              <CardBody className="overflow-x-auto p-0">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2 font-medium">Stage</th>
                      <th className="px-4 py-2 font-medium">Deals</th>
                      <th className="px-4 py-2 font-medium">Expected revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {PIPELINE_STAGES.map((stage: PipelineStage) => {
                      const row = monthly.byStage.find((r) => r.stage === stage)
                      return (
                        <tr key={stage}>
                          <td className="px-4 py-2">
                            <Badge tone={stageBadgeTone(stage)}>{stage}</Badge>
                          </td>
                          <td className="px-4 py-2 text-slate-700">{row?.count ?? 0}</td>
                          <td className="px-4 py-2 font-medium text-slate-800">
                            {formatHkd(row?.value ?? 0)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </CardBody>
            </Card>
          </div>
        ) : null}

        {tab === 'pic' ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Revenue owned by PIC"
                description="Live pipeline expected revenue"
              />
              <CardBody>
                <BarChart items={picReport.chart} valueLabel={formatHkd} />
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="PIC scorecard" description="Live / draft / won / overdue follow-ups" />
              <CardBody className="overflow-x-auto p-0">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2 font-medium">PIC</th>
                      <th className="px-4 py-2 font-medium">Live</th>
                      <th className="px-4 py-2 font-medium">Draft</th>
                      <th className="px-4 py-2 font-medium">Won/Live</th>
                      <th className="px-4 py-2 font-medium">Overdue FU</th>
                      <th className="px-4 py-2 font-medium">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {picReport.rows.map((r) => (
                      <tr key={r.pic}>
                        <td className="px-4 py-2 font-medium text-slate-800">{r.pic}</td>
                        <td className="px-4 py-2 text-slate-600">{r.live}</td>
                        <td className="px-4 py-2 text-slate-600">{r.draft}</td>
                        <td className="px-4 py-2 text-slate-600">{r.won}</td>
                        <td className="px-4 py-2">
                          <span className={r.overdue > 0 ? 'font-medium text-rose-600' : 'text-slate-600'}>
                            {r.overdue}
                          </span>
                        </td>
                        <td className="px-4 py-2 font-medium text-slate-800">
                          {formatHkd(r.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardBody>
            </Card>
          </div>
        ) : null}
      </div>
    </AppShell>
  )
}

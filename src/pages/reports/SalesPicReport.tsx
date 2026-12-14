import {
  Activity,
  ArrowLeft,
  Banknote,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  School,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextSelect } from '../../components/ui/Field'
import {
  DASHBOARD_PICS,
  FOLLOW_UP_HEALTH,
  SALES_COLLECTIONS,
  SALES_LEADS,
  SALES_MEETINGS,
  SALES_RECEIPTS,
  TASK_DONE_BY_PIC,
  type DashboardPic,
  type SalesTimeView,
} from '../../data/salesPicMock'
import { PIPELINE_STAGES } from '../../types'
import { formatHubHkd } from '../../utils/format'
import {
  addDaysIso,
  hktTodayIso,
  hktYearMonth,
  parseIsoDate,
  shiftYearMonth,
  startOfWeekMonday,
} from '../../utils/hktDate'

const TIME_VIEWS: SalesTimeView[] = ['weekly', 'monthly', 'quarterly', 'lifetime']
const TABS = [
  { key: 'overview', label: 'Overview', icon: Activity },
  { key: 'projects', label: 'Schools & Projects', icon: School },
  { key: 'meetings', label: 'Meetings', icon: CalendarDays },
  { key: 'cash', label: 'Cash Collected', icon: Banknote },
] as const

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

type TabKey = (typeof TABS)[number]['key']
type TrendMetric = 'leads' | 'meetings' | 'expected' | 'won' | 'wonAmount' | 'cash'

function monthLabel(yearMonth: string) {
  const [year, month] = yearMonth.split('-').map(Number)
  return `${SHORT_MONTHS[(month ?? 1) - 1]} ${year}`
}

function quarterOf(iso: string) {
  const month = Number(iso.slice(5, 7))
  return Math.floor((month - 1) / 3) + 1
}

function periodBounds(view: SalesTimeView, anchor: string) {
  if (view === 'lifetime') return { start: '0000-01-01', end: '9999-12-31', label: 'Lifetime' }
  if (view === 'weekly') {
    const start = startOfWeekMonday(anchor)
    const end = addDaysIso(start, 6)
    const s = parseIsoDate(start)
    const e = parseIsoDate(end)
    return {
      start,
      end,
      label: `${s.getUTCDate()} ${SHORT_MONTHS[s.getUTCMonth()]} – ${e.getUTCDate()} ${SHORT_MONTHS[e.getUTCMonth()]} ${e.getUTCFullYear()}`,
    }
  }
  if (view === 'quarterly') {
    const year = Number(anchor.slice(0, 4))
    const q = quarterOf(anchor)
    const startMonth = (q - 1) * 3 + 1
    const endMonth = startMonth + 2
    const last = new Date(Date.UTC(year, endMonth, 0)).getUTCDate()
    return {
      start: `${year}-${String(startMonth).padStart(2, '0')}-01`,
      end: `${year}-${String(endMonth).padStart(2, '0')}-${String(last).padStart(2, '0')}`,
      label: `Q${q} ${year}`,
    }
  }
  const yearMonth = anchor.slice(0, 7)
  const [year, month] = yearMonth.split('-').map(Number)
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return {
    start: `${yearMonth}-01`,
    end: `${yearMonth}-${String(last).padStart(2, '0')}`,
    label: monthLabel(yearMonth),
  }
}

function shiftAnchor(view: SalesTimeView, anchor: string, delta: number) {
  if (view === 'weekly') return addDaysIso(anchor, delta * 7)
  if (view === 'quarterly') return `${shiftYearMonth(anchor.slice(0, 7), delta * 3)}-01`
  if (view === 'lifetime') return anchor
  return `${shiftYearMonth(anchor.slice(0, 7), delta)}-01`
}

function inRange(date: string | undefined, start: string, end: string) {
  return !!date && date >= start && date <= end
}

function SalesKpi({
  label,
  value,
  tone,
  onClick,
}: {
  label: string
  value: string
  tone: 'sky' | 'violet' | 'mint'
  onClick?: () => void
}) {
  const tones = {
    sky: 'border-sky-100 bg-sky-50/70 text-sky-800',
    violet: 'border-violet-100 bg-violet-50/70 text-violet-800',
    mint: 'border-emerald-100 bg-emerald-50/80 text-emerald-800',
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-[112px] flex-col justify-between rounded-xl border p-4 text-left shadow-sm ${tones[tone]} ${onClick ? 'cursor-pointer hover:shadow-md' : 'cursor-default'}`}
    >
      <p className="truncate text-xs font-medium">{label}</p>
      <p className="text-2xl font-semibold tabular-nums text-slate-900">{value}</p>
    </button>
  )
}

export function SalesPicReport() {
  const today = hktTodayIso()
  const [view, setView] = useState<SalesTimeView>('monthly')
  const [anchor, setAnchor] = useState(today)
  const [pic, setPic] = useState<'all' | DashboardPic>('all')
  const [stages, setStages] = useState<string[]>([])
  const [stageOpen, setStageOpen] = useState(false)
  const [tab, setTab] = useState<TabKey>('overview')
  const [metric, setMetric] = useState<TrendMetric>('leads')
  const [schoolQuery, setSchoolQuery] = useState('')

  const period = periodBounds(view, anchor)
  const stageLabel =
    stages.length === 0 || stages.length === PIPELINE_STAGES.length
      ? 'All stages'
      : stages.length === 1
        ? stages[0]
        : `${stages.length} stages`

  const leads = useMemo(
    () =>
      SALES_LEADS.filter(
        (row) =>
          (pic === 'all' || row.pic === pic) && (stages.length === 0 || stages.includes(row.stage)),
      ),
    [pic, stages],
  )
  const meetings = useMemo(
    () => SALES_MEETINGS.filter((row) => pic === 'all' || row.pic === pic),
    [pic],
  )
  const receipts = useMemo(
    () =>
      SALES_RECEIPTS.filter((row) => pic === 'all' || row.pic === pic),
    [pic],
  )

  const periodLeads = leads.filter((row) => inRange(row.leadDate, period.start, period.end))
  const periodWon = leads.filter((row) => inRange(row.wonDate, period.start, period.end))
  const periodMeetings = meetings.filter((row) => inRange(row.date, period.start, period.end))
  const periodReceipts = receipts.filter((row) => inRange(row.date, period.start, period.end))
  const cashTotal = periodReceipts.reduce((sum, row) => sum + (pic === 'all' || row.pic === pic ? row.amountHkd : 0), 0)
  const expected = periodLeads.reduce((sum, row) => sum + row.expectedHkd, 0)
  const wonAmount = periodWon.reduce((sum, row) => sum + row.confirmedHkd, 0)
  const meetingCounts = {
    total: periodMeetings.length,
    newLead: periodMeetings.filter((row) => row.type === 'New Lead').length,
    resell: periodMeetings.filter((row) => row.type === 'Re-sell').length,
    followUp: periodMeetings.filter((row) => row.type === 'Follow-up').length,
    unclassified: periodMeetings.filter((row) => row.type === 'Unclassified').length,
  }

  const trend = useMemo(() => {
    const points: { label: string; value: number }[] = []
    const count = view === 'weekly' ? 8 : 6
    for (let i = count - 1; i >= 0; i -= 1) {
      const pointAnchor = shiftAnchor(view === 'lifetime' ? 'monthly' : view, anchor, -i)
      const bounds = periodBounds(view === 'lifetime' ? 'monthly' : view, pointAnchor)
      const leadRows = leads.filter((row) => inRange(row.leadDate, bounds.start, bounds.end))
      const meetRows = meetings.filter((row) => inRange(row.date, bounds.start, bounds.end))
      const wonRows = leads.filter((row) => inRange(row.wonDate, bounds.start, bounds.end))
      const cashRows = receipts.filter((row) => inRange(row.date, bounds.start, bounds.end))
      const value =
        metric === 'leads'
          ? leadRows.length
          : metric === 'meetings'
            ? meetRows.length
            : metric === 'won'
              ? wonRows.length
              : metric === 'expected'
                ? leadRows.reduce((sum, row) => sum + row.expectedHkd, 0)
                : metric === 'wonAmount'
                  ? wonRows.reduce((sum, row) => sum + row.confirmedHkd, 0)
                  : cashRows.reduce((sum, row) => sum + row.amountHkd, 0)
      points.push({ label: view === 'weekly' ? bounds.start.slice(5).replace('-', '/') : bounds.label, value })
    }
    return points
  }, [view, anchor, leads, meetings, receipts, metric])

  const maxTrend = Math.max(1, ...trend.map((point) => point.value))
  const moneyMetric = metric === 'expected' || metric === 'wonAmount' || metric === 'cash'

  const picRows = DASHBOARD_PICS.filter((name) => pic === 'all' || name === pic).map((name) => {
    const picLeads = periodLeads.filter((row) => row.pic === name)
    const picMeetings = periodMeetings.filter((row) => row.pic === name)
    const picWon = periodWon.filter((row) => row.pic === name)
    const picCash = periodReceipts.filter((row) => row.pic === name).reduce((sum, row) => sum + row.amountHkd, 0)
    const health = FOLLOW_UP_HEALTH.find((row) => row.pic === name)
    return {
      name,
      leads: picLeads.length,
      meetings: picMeetings.length,
      newLead: picMeetings.filter((row) => row.type === 'New Lead').length,
      resell: picMeetings.filter((row) => row.type === 'Re-sell').length,
      expected: picLeads.reduce((sum, row) => sum + row.expectedHkd, 0),
      won: picWon.length,
      wonAmount: picWon.reduce((sum, row) => sum + row.confirmedHkd, 0),
      cash: picCash,
      done: TASK_DONE_BY_PIC[name],
      overdue: health?.overdue ?? 0,
    }
  })

  const followRows = FOLLOW_UP_HEALTH.filter((row) => pic === 'all' || row.pic === pic)
  const query = schoolQuery.trim().toLowerCase()
  const schoolRows = periodLeads
    .filter((row) => !query || row.school.toLowerCase().includes(query) || (row.schoolZh ?? '').includes(schoolQuery.trim()))
  const meetingRows = periodMeetings.filter(
    (row) => !query || row.school.toLowerCase().includes(query) || (row.schoolZh ?? '').includes(schoolQuery.trim()),
  )
  const cashRows = periodReceipts.filter(
    (row) => !query || row.school.toLowerCase().includes(query) || (row.schoolZh ?? '').includes(schoolQuery.trim()),
  )
  const collectionRows = SALES_COLLECTIONS.filter((row) => {
    if (view !== 'lifetime' && view !== 'monthly' && row.month !== hktYearMonth()) return row.month.startsWith(period.start.slice(0, 7))
    if (view === 'monthly' && row.month !== period.start.slice(0, 7)) return false
    if (pic !== 'all' && row.pic !== pic) return false
    return !query || row.school.toLowerCase().includes(query)
  })
  const collectionTotals = collectionRows.reduce(
    (acc, row) => ({
      expected: acc.expected + row.amountHkd,
      received: acc.received + row.receivedHkd,
      still: acc.still + Math.max(0, row.amountHkd - row.receivedHkd),
      risk: acc.risk + (row.status === 'At Risk' ? Math.max(0, row.amountHkd - row.receivedHkd) : 0),
    }),
    { expected: 0, received: 0, still: 0, risk: 0 },
  )

  return (
    <AppShell title="Sales PIC Performance" description="Sales activity, pipeline value and commercial results by Primary PIC." actions={<span />}>
      <section className="mb-5 rounded-xl border border-sky-100 bg-sky-50/40 p-5 shadow-sm">
        <Link to="/reports" className="inline-flex items-center gap-1 text-sm font-medium text-sky-800 hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Reports
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Sales PIC Performance</h1>
        <Button variant="outline" size="sm" className="mt-3">
          <CalendarDays className="h-4 w-4" />
          View Activities
        </Button>
        <p className="mt-1 text-sm text-slate-500">
          Leads, meetings, pipeline, wins and actual cash collected — every figure opens to its schools and projects.
        </p>

        <div className="mt-5 grid gap-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end lg:gap-x-6">
          <div className="min-w-0 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-sky-800">Time view</div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5" role="group" aria-label="Time view">
              {TIME_VIEWS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setView(item)}
                  className={`rounded-md px-3 py-1.5 text-sm capitalize ${view === item ? 'bg-white font-semibold text-slate-900 shadow-sm' : 'text-slate-500'}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {view !== 'lifetime' ? (
            <div className="min-w-0 space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-sky-800">Period</div>
              <div className="flex items-center gap-1.5">
                <Button variant="outline" size="sm" aria-label="Previous period" onClick={() => setAnchor((value) => shiftAnchor(view, value, -1))}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="min-w-[120px] px-2 text-center text-sm font-semibold">{period.label}</span>
                <Button variant="outline" size="sm" aria-label="Next period" onClick={() => setAnchor((value) => shiftAnchor(view, value, 1))}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setAnchor(today)}>
                  Current
                </Button>
              </div>
            </div>
          ) : null}

          <div className="min-w-0 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-sky-800">Primary PIC</div>
            <TextSelect
              className="w-[200px]"
              aria-label="Primary PIC"
              value={pic}
              onChange={(event) => setPic(event.target.value as 'all' | DashboardPic)}
            >
              <option value="all">All PICs</option>
              {DASHBOARD_PICS.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </TextSelect>
          </div>

          <div className="relative min-w-0 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-sky-800">Stage</div>
            <Button variant="outline" className="gap-2" onClick={() => setStageOpen((open) => !open)}>
              {stageLabel}
            </Button>
            {stageOpen ? (
              <div className="absolute z-10 mt-1 w-72 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                <p className="px-2 pb-2 text-xs text-slate-500">
                  Applies to leads, revenue and won figures only — never to meetings or cash.
                </p>
                {PIPELINE_STAGES.map((stage) => (
                  <label key={stage} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={stages.includes(stage)}
                      onChange={() =>
                        setStages((current) =>
                          current.includes(stage) ? current.filter((item) => item !== stage) : [...current, stage],
                        )
                      }
                    />
                    {stage}
                  </label>
                ))}
                {stages.length > 0 ? (
                  <Button variant="ghost" size="sm" className="mt-1 w-full" onClick={() => setStages([])}>
                    Clear
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="mb-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
        {TABS.map((item) => {
          const Icon = item.icon
          const active = tab === item.key
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium ${active ? 'bg-sky-50 text-sky-900' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <span className={`flex h-6 w-6 items-center justify-center rounded-lg ${active ? 'bg-sky-600 text-white' : 'bg-sky-50 text-sky-700'}`}>
                <Icon className="h-3.5 w-3.5" />
              </span>
              {item.label}
            </button>
          )
        })}
      </div>

      {tab === 'overview' ? (
        <div className="space-y-6">
          <div>
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Activity & pipeline</h3>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <SalesKpi label="New Leads" value={String(periodLeads.length)} tone="sky" onClick={() => setTab('projects')} />
              <SalesKpi label="Total Meetings" value={String(meetingCounts.total)} tone="violet" onClick={() => setTab('meetings')} />
              <SalesKpi label="New Lead Meetings" value={String(meetingCounts.newLead)} tone="violet" onClick={() => setTab('meetings')} />
              <SalesKpi label="Re-sell Meetings" value={String(meetingCounts.resell)} tone="violet" onClick={() => setTab('meetings')} />
              <SalesKpi label="Expected Revenue" value={formatHubHkd(expected)} tone="sky" />
              <SalesKpi label="Commercially Won" value={String(periodWon.length)} tone="sky" />
              <SalesKpi label="Won Amount" value={formatHubHkd(wonAmount)} tone="sky" />
              <SalesKpi label="Actual Cash Collected" value={formatHubHkd(cashTotal)} tone="mint" onClick={() => setTab('cash')} />
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Green card = realised cash received. All other money figures are pipeline values. “—” means you don't have access to that figure.
            </p>
          </div>

          <Card>
            <CardHeader
              title="Performance trend"
              description="Switch the metric to compare periods"
              action={
                <TextSelect aria-label="Trend metric" className="w-[200px]" value={metric} onChange={(event) => setMetric(event.target.value as TrendMetric)}>
                  <option value="leads">New Leads</option>
                  <option value="meetings">Meetings</option>
                  <option value="expected">Expected Revenue</option>
                  <option value="won">Won (count)</option>
                  <option value="wonAmount">Won Amount</option>
                  <option value="cash">Actual Cash Collected</option>
                </TextSelect>
              }
            />
            <CardBody>
              <div className="flex h-[260px] items-end gap-2">
                {trend.map((point) => (
                  <div key={point.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                    <div className="flex h-[210px] w-full items-end">
                      <div
                        className="w-full rounded-t-md bg-blue-600"
                        style={{ height: `${Math.max(6, (point.value / maxTrend) * 100)}%` }}
                        title={moneyMetric ? formatHubHkd(point.value) : String(point.value)}
                      />
                    </div>
                    <span className="truncate text-[11px] text-slate-500">{point.label}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Performance by PIC"
              description="Click a PIC to focus the whole report on them. Tasks are secondary indicators (completed in period; overdue = open now)."
            />
            <CardBody className="overflow-x-auto p-0">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    {['Primary PIC', 'New Leads', 'Meetings', 'New Lead Mtg', 'Re-sell Mtg', 'Expected Revenue', 'Won', 'Won Amount', 'Cash Collected', 'Tasks Done', 'Overdue'].map((heading) => (
                      <th key={heading} className={`px-3 py-2 ${heading === 'Primary PIC' ? '' : 'text-right'}`}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {picRows.map((row) => (
                    <tr
                      key={row.name}
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() => setPic((current) => (current === row.name ? 'all' : row.name))}
                    >
                      <td className="px-3 py-2 font-medium text-slate-900">{row.name}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{row.leads}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{row.meetings}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{row.newLead}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{row.resell}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{formatHubHkd(row.expected)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{row.won}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{formatHubHkd(row.wonAmount)}</td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums text-emerald-700">{formatHubHkd(row.cash)}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-slate-500">{row.done}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-slate-500">{row.overdue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Follow-up Health"
              description="Scheduled follow-ups per Primary PIC. “No Follow-up Scheduled” is informational only and does not indicate a missed follow-up."
            />
            <CardBody className="overflow-x-auto p-0">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2">PIC</th>
                    <th className="px-3 py-2 text-right">Scheduled open</th>
                    <th className="px-3 py-2 text-right">Overdue</th>
                    <th className="px-3 py-2 text-right">Due today</th>
                    <th className="px-3 py-2 text-right">Due in 7 days</th>
                    <th className="px-3 py-2 text-right">No follow-up scheduled</th>
                    <th className="px-3 py-2">Oldest overdue</th>
                    <th className="px-3 py-2 text-right">Avg overdue days</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {followRows.map((row) => (
                    <tr key={row.pic}>
                      <td className="px-3 py-2 font-medium text-slate-900">{row.pic}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{row.scheduledOpen}</td>
                      <td className={`px-3 py-2 text-right tabular-nums ${row.overdue ? 'font-semibold text-rose-700' : ''}`}>{row.overdue}</td>
                      <td className={`px-3 py-2 text-right tabular-nums ${row.dueToday ? 'text-orange-800' : ''}`}>{row.dueToday}</td>
                      <td className={`px-3 py-2 text-right tabular-nums ${row.dueSoon ? 'text-amber-800' : ''}`}>{row.dueSoon}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-slate-500">{row.noFollowUp}</td>
                      <td className="px-3 py-2 tabular-nums">{row.oldestOverdue ?? '—'}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{row.avgOverdueDays == null ? '—' : row.avgOverdueDays.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardBody>
          </Card>
        </div>
      ) : null}

      {tab === 'projects' ? (
        <Card>
          <CardHeader title="Schools & Projects" description={`${periodLeads.length} projects · ${formatHubHkd(expected)}`} />
          <CardBody>
            <input
              value={schoolQuery}
              onChange={(event) => setSchoolQuery(event.target.value)}
              placeholder="Search school"
              aria-label="Search school"
              className="mb-3 h-9 w-64 rounded-md border border-slate-300 px-3 text-sm"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    {['School', 'Primary PIC', 'Projects', 'Expected Revenue', 'QEF Type', 'Stage', 'Project'].map((heading) => (
                      <th key={heading} className="px-3 py-2">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schoolRows.length === 0 ? (
                    <tr><td colSpan={7} className="px-3 py-8 text-center text-slate-500">No projects with a Lead Date in this period.</td></tr>
                  ) : (
                    schoolRows.map((row) => (
                      <tr key={row.id}>
                        <td className="px-3 py-2">
                          <p className="font-medium text-slate-900">{row.schoolZh || row.school}</p>
                          {row.schoolZh ? <p className="text-xs text-slate-500">{row.school}</p> : null}
                        </td>
                        <td className="px-3 py-2">{row.pic}</td>
                        <td className="px-3 py-2">1</td>
                        <td className="px-3 py-2">{formatHubHkd(row.expectedHkd)}</td>
                        <td className="px-3 py-2">{row.qefType}</td>
                        <td className="px-3 py-2"><Badge>{row.stage}</Badge></td>
                        <td className="px-3 py-2">{row.title}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      ) : null}

      {tab === 'meetings' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <SalesKpi label="Total Meetings" value={String(meetingCounts.total)} tone="violet" />
            <SalesKpi label="New Lead Meetings" value={String(meetingCounts.newLead)} tone="violet" />
            <SalesKpi label="Re-sell Meetings" value={String(meetingCounts.resell)} tone="violet" />
            <SalesKpi label="Follow-up / Unclassified" value={`${meetingCounts.followUp} / ${meetingCounts.unclassified}`} tone="violet" />
          </div>
          <Card>
            <CardHeader title="Meetings" description={period.label} />
            <CardBody>
              <input
                value={schoolQuery}
                onChange={(event) => setSchoolQuery(event.target.value)}
                placeholder="Search school"
                aria-label="Search school"
                className="mb-3 h-9 w-64 rounded-md border border-slate-300 px-3 text-sm"
              />
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                    <tr>
                      {['Meeting Date', 'School', 'Meeting Type', 'Expected Revenue', 'QEF Type', 'Project', 'PIC'].map((heading) => (
                        <th key={heading} className="px-3 py-2">{heading}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {meetingRows.length === 0 ? (
                      <tr><td colSpan={7} className="px-3 py-8 text-center text-slate-500">No meetings recorded in this period.</td></tr>
                    ) : (
                      meetingRows.map((row) => (
                        <tr key={row.id}>
                          <td className="px-3 py-2 tabular-nums">{row.date.split('-').reverse().join('/')}</td>
                          <td className="px-3 py-2">{row.schoolZh || row.school}</td>
                          <td className="px-3 py-2"><Badge tone={row.type === 'Unclassified' ? 'slate' : 'blue'}>{row.type}</Badge></td>
                          <td className="px-3 py-2">{formatHubHkd(row.expectedHkd)}</td>
                          <td className="px-3 py-2">{row.qefType}</td>
                          <td className="px-3 py-2">{row.project}</td>
                          <td className="px-3 py-2">{row.pic}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardBody>
          </Card>
        </div>
      ) : null}

      {tab === 'cash' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <SalesKpi label="Total Expected" value={formatHubHkd(collectionTotals.expected)} tone="mint" />
            <SalesKpi label="Received" value={formatHubHkd(collectionTotals.received)} tone="mint" />
            <SalesKpi label="Still Expected" value={formatHubHkd(collectionTotals.still)} tone="sky" />
            <SalesKpi label="At Risk" value={formatHubHkd(collectionTotals.risk)} tone="violet" />
          </div>
          <Card>
            <CardHeader title={`School collections · ${period.label}`} description="From Monthly School Collections, by the entry's Sales PIC. Read-only." />
            <CardBody className="overflow-x-auto p-0">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    {['School', 'Sales PIC', 'Project', 'Amount', 'Received', 'Status', 'Reason'].map((heading) => (
                      <th key={heading} className="px-3 py-2">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {collectionRows.map((row) => (
                    <tr key={row.id}>
                      <td className="px-3 py-2">{row.schoolZh || row.school}</td>
                      <td className="px-3 py-2">{row.pic}</td>
                      <td className="px-3 py-2">{row.project}</td>
                      <td className="px-3 py-2 font-semibold">{formatHubHkd(row.amountHkd)}</td>
                      <td className="px-3 py-2">{formatHubHkd(row.receivedHkd)}</td>
                      <td className="px-3 py-2"><Badge tone={row.status === 'At Risk' ? 'red' : 'slate'}>{row.status}</Badge></td>
                      <td className="px-3 py-2 text-slate-600">{row.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardBody>
          </Card>
          <h3 className="pt-2 text-sm font-semibold">Payments received</h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <SalesKpi label="Total receipts" value={formatHubHkd(cashTotal)} tone="mint" />
            <SalesKpi
              label="Attributed to PICs"
              value={formatHubHkd(periodReceipts.filter((row) => row.pic !== 'Unassigned').reduce((sum, row) => sum + row.amountHkd, 0))}
              tone="mint"
            />
            <SalesKpi
              label="Unassigned"
              value={formatHubHkd(periodReceipts.filter((row) => row.pic === 'Unassigned').reduce((sum, row) => sum + row.amountHkd, 0))}
              tone="sky"
            />
          </div>
          <Card>
            <CardHeader title="Payments received" description="Read-only. Payments are recorded and assigned to PICs in Monthly School Collections." />
            <CardBody className="overflow-x-auto p-0">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    {['Receipt Date', 'School', 'Project', 'Sales PIC / Attribution', 'Amount Received', 'Reference'].map((heading) => (
                      <th key={heading} className="px-3 py-2">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {cashRows.length === 0 ? (
                    <tr><td colSpan={6} className="px-3 py-8 text-center text-slate-500">No payments received in this period.</td></tr>
                  ) : (
                    cashRows.map((row) => (
                      <tr key={row.id}>
                        <td className="px-3 py-2 tabular-nums">{row.date.split('-').reverse().join('/')}</td>
                        <td className="px-3 py-2">{row.schoolZh || row.school}</td>
                        <td className="px-3 py-2">{row.project}</td>
                        <td className="px-3 py-2">{row.pic}</td>
                        <td className="px-3 py-2 font-semibold">{formatHubHkd(row.amountHkd)}</td>
                        <td className="px-3 py-2 text-slate-500">{row.reference}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </CardBody>
          </Card>
        </div>
      ) : null}
    </AppShell>
  )
}

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  ComingSoonNotice,
  ReportBackBar,
  ReportMetricCard,
  ReportPeriodBar,
} from '../../components/reports/ReportPageChrome'
import { AppShell } from '../../components/layout/AppShell'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextSelect } from '../../components/ui/Field'
import { REPORT_PICS, WEEK_DAY_ACTIVITY, WEEK_PROJECTS } from '../../data/reportMock'
import {
  addDaysIso,
  formatWeekRange,
  hktTodayIso,
  parseIsoDate,
  startOfWeekMonday,
  weekdaysMonFri,
} from '../../utils/hktDate'
import { formatHubHkd } from '../../utils/format'

export function WeeklyActivityReport() {
  const today = hktTodayIso()
  const thisWeekStart = startOfWeekMonday(today)
  const [weekStart, setWeekStart] = useState(thisWeekStart)
  const [pic, setPic] = useState<(typeof REPORT_PICS)[number]>('All PICs')

  const days = useMemo(() => weekdaysMonFri(weekStart), [weekStart])

  const dayRows = useMemo(() => {
    const source =
      weekStart === '2026-12-14'
        ? WEEK_DAY_ACTIVITY
        : WEEK_DAY_ACTIVITY.map((row, i) => ({
            ...row,
            date: days[i % days.length],
          }))
    const filtered = source.filter((row) => pic === 'All PICs' || row.pic === pic)
    return days.map((date) => {
      const slice = filtered.filter((row) => row.date === date)
      return {
        date,
        opps: slice.reduce((s, r) => s + r.opps, 0),
        tasksCreated: slice.reduce((s, r) => s + r.tasksCreated, 0),
        tasksCompleted: slice.reduce((s, r) => s + r.tasksCompleted, 0),
        qefSubs: slice.reduce((s, r) => s + r.qefSubs, 0),
        qefApps: slice.reduce((s, r) => s + r.qefApps, 0),
      }
    })
  }, [weekStart, days, pic])

  const projects = useMemo(() => {
    const source =
      weekStart === '2026-12-14'
        ? WEEK_PROJECTS
        : WEEK_PROJECTS.map((project, i) => ({
            ...project,
            id: `${project.id}-${weekStart}`,
            date: days[i % days.length],
          }))
    return source.filter((project) => {
      if (project.date < days[0] || project.date > days[4]) return false
      if (pic !== 'All PICs' && project.pic !== pic) return false
      return true
    })
  }, [weekStart, days, pic])

  const kpis = useMemo(
    () => ({
      projectsCreated: projects.length,
      tasksCreated: dayRows.reduce((s, r) => s + r.tasksCreated, 0),
      tasksCompleted: dayRows.reduce((s, r) => s + r.tasksCompleted, 0),
      qefSubmissions: dayRows.reduce((s, r) => s + r.qefSubs, 0),
      qefApprovals: dayRows.reduce((s, r) => s + r.qefApps, 0),
    }),
    [projects, dayRows],
  )

  return (
    <AppShell
      title="Weekly Activity"
      description="Monday to Friday events from the live CRM."
      actions={<span />}
    >
      <ReportBackBar />

      <ReportPeriodBar
        title="Reporting period"
        description="Choose the week shown in this operational summary"
        summary={formatWeekRange(weekStart)}
      >
        <Button
          variant="outline"
          size="sm"
          aria-label="Previous week"
          onClick={() => setWeekStart((w) => addDaysIso(w, -7))}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-[220px] text-center text-sm font-medium text-slate-900">
          {formatWeekRange(weekStart)}
        </div>
        <Button
          variant="outline"
          size="sm"
          aria-label="Next week"
          onClick={() => setWeekStart((w) => addDaysIso(w, 7))}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={() => setWeekStart(thisWeekStart)}>
          This week
        </Button>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-slate-500">Primary PIC</span>
          <TextSelect
            className="h-9 w-[200px]"
            value={pic}
            onChange={(e) => setPic(e.target.value as (typeof REPORT_PICS)[number])}
          >
            {REPORT_PICS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </TextSelect>
        </div>
      </ReportPeriodBar>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <ReportMetricCard label="Projects created" value={String(kpis.projectsCreated)} tone="primary" />
        <ReportMetricCard label="Tasks created" value={String(kpis.tasksCreated)} tone="neutral" />
        <ReportMetricCard label="Tasks completed" value={String(kpis.tasksCompleted)} tone="success" />
        <ReportMetricCard label="QEF submissions" value={String(kpis.qefSubmissions)} tone="info" />
        <ReportMetricCard label="QEF approvals" value={String(kpis.qefApprovals)} tone="success" />
      </div>

      <Card className="mt-4">
        <CardHeader title="Events by day" description="Monday to Friday activity in Hong Kong time" />
        <CardBody>
          <div className="grid grid-cols-5 gap-2 text-sm">
            {dayRows.map((day) => (
              <div key={day.date} className="rounded border border-slate-200 p-2">
                <p className="font-medium text-slate-900">
                  {parseIsoDate(day.date).toLocaleString('en', { weekday: 'short', timeZone: 'UTC' })}
                </p>
                <p className="mb-2 text-xs text-slate-500">{day.date}</p>
                <ul className="space-y-1 text-xs">
                  <li>
                    Opps created: <strong>{day.opps}</strong>
                  </li>
                  <li>
                    Tasks created: <strong>{day.tasksCreated}</strong>
                  </li>
                  <li>
                    Tasks completed: <strong>{day.tasksCompleted}</strong>
                  </li>
                  <li>
                    QEF submissions: <strong>{day.qefSubs}</strong>
                  </li>
                  <li>
                    QEF approvals: <strong>{day.qefApps}</strong>
                  </li>
                </ul>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader title="Projects created this week" />
        <CardBody>
          {projects.length === 0 ? (
            <p className="text-sm text-slate-500">No projects created this week</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {projects.map((project) => (
                <li key={project.id} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">{project.title}</p>
                    <p className="truncate text-xs text-slate-500">
                      {project.school} · {project.pic || 'Unassigned'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs">
                    <Badge tone="slate">Exp {formatHubHkd(project.expectedHkd)}</Badge>
                    <Badge tone="slate">QEF {formatHubHkd(project.qefHkd)}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      <ComingSoonNotice
        items={['Weekly PDF export', 'Slack/email digest', 'Custom event categories']}
      />
    </AppShell>
  )
}

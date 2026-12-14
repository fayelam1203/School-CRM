import { Briefcase, CalendarDays, ChevronLeft, ChevronRight, FolderPlus, PhoneCall } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ReportsBackLink } from '../../components/reports/ReportsBackLink'
import { AppShell } from '../../components/layout/AppShell'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextSelect } from '../../components/ui/Field'
import { KpiCard } from '../../components/ui/KpiCard'
import { REPORT_PICS, WEEK_EVENTS, WEEK_PROJECTS } from '../../data/reportMock'
import { formatHkd } from '../../utils/format'
import {
  addDaysIso,
  formatDayHeading,
  formatWeekRange,
  hktTodayIso,
  startOfWeekMonday,
  weekdaysMonFri,
} from '../../utils/hktDate'

export function WeeklyActivityReport() {
  const today = hktTodayIso()
  const thisWeekStart = startOfWeekMonday(today)
  const [weekStart, setWeekStart] = useState(thisWeekStart)
  const [pic, setPic] = useState<(typeof REPORT_PICS)[number]>('All PICs')

  const days = useMemo(() => weekdaysMonFri(weekStart), [weekStart])
  const weekEnd = addDaysIso(weekStart, 6)

  const events = useMemo(() => {
    const source =
      weekStart === '2026-12-14'
        ? WEEK_EVENTS
        : WEEK_EVENTS.map((event, i) => ({
            ...event,
            id: `${event.id}-${weekStart}`,
            date: days[i % days.length],
          }))
    return source.filter((event) => {
      if (event.date < weekStart || event.date > weekEnd) return false
      if (pic !== 'All PICs' && event.pic !== pic) return false
      return days.includes(event.date)
    })
  }, [weekStart, weekEnd, days, pic])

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

  const followUps = pic === 'All PICs' ? 5 : pic === 'Betty Ho' ? 2 : 1

  return (
    <AppShell
      title="Weekly Activity"
      description="Events by weekday, PIC filter, and projects created this week."
      actions={<span />}
    >
      <div className="space-y-5">
        <ReportsBackLink />

        <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              aria-label="Previous week"
              onClick={() => setWeekStart((w) => addDaysIso(w, -7))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <p className="min-w-[12rem] text-center text-sm font-semibold text-slate-900">
              {formatWeekRange(weekStart)}
            </p>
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
          </div>
          <label className="block min-w-[180px] space-y-1">
            <span className="text-xs font-medium text-slate-600">Primary PIC</span>
            <TextSelect
              value={pic}
              onChange={(e) => setPic(e.target.value as (typeof REPORT_PICS)[number])}
            >
              {REPORT_PICS.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </TextSelect>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Events"
            value={String(events.length)}
            hint="Mon–Fri in this week"
            icon={CalendarDays}
            accent="blue"
          />
          <KpiCard
            label="Projects created"
            value={String(projects.length)}
            hint="New leads this week"
            icon={FolderPlus}
            accent="emerald"
          />
          <KpiCard
            label="Follow-ups due"
            value={String(followUps)}
            hint={pic === 'All PICs' ? 'All primary PICs' : pic}
            icon={PhoneCall}
            accent="amber"
          />
          <KpiCard
            label="Pipeline added"
            value={formatHkd(projects.reduce((s, p) => s + p.expectedHkd, 0))}
            hint="Expected from new projects"
            icon={Briefcase}
            accent="rose"
          />
        </div>

        <Card>
          <CardHeader title="Events by day" description="Monday to Friday columns" />
          <CardBody>
            <div className="grid gap-3 md:grid-cols-5">
              {days.map((day) => {
                const dayEvents = events.filter((event) => event.date === day)
                return (
                  <div key={day} className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {formatDayHeading(day)}
                    </p>
                    {dayEvents.length === 0 ? (
                      <p className="text-xs text-slate-400">No events</p>
                    ) : (
                      <ul className="space-y-2">
                        {dayEvents.map((event) => (
                          <li key={event.id} className="rounded-md border border-slate-200 bg-white p-2">
                            <p className="text-sm font-medium text-slate-900">{event.title}</p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {event.time ?? 'All day'} · {event.pic}
                            </p>
                            <div className="mt-1.5">
                              <Badge tone="blue">{event.category}</Badge>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )
              })}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Projects created this week"
            description={`${projects.length} new project${projects.length === 1 ? '' : 's'}`}
          />
          <CardBody className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Project</th>
                  <th className="px-4 py-2 font-medium">School · PIC</th>
                  <th className="px-4 py-2 font-medium">Lead date</th>
                  <th className="px-4 py-2 font-medium">Expected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                      No projects created this week.
                    </td>
                  </tr>
                ) : (
                  projects.map((project) => (
                    <tr key={project.id}>
                      <td className="px-4 py-2 font-medium text-slate-900">{project.title}</td>
                      <td className="px-4 py-2 text-slate-600">
                        {project.school} · {project.pic}
                      </td>
                      <td className="px-4 py-2 text-slate-600">{project.date}</td>
                      <td className="px-4 py-2 font-medium text-slate-800">
                        {formatHkd(project.expectedHkd)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </CardBody>
        </Card>
      </div>
    </AppShell>
  )
}

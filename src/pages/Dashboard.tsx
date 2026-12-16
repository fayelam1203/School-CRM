import {
  AlertTriangle,
  Briefcase,
  CircleDollarSign,
  TrendingUp,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge, stageBadgeTone } from '../components/ui/Badge'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { KpiCard } from '../components/ui/KpiCard'
import { useData } from '../context/DataContext'
import { CAPTURE_STAGE_ORDER } from '../data/reportMock'
import { formatDate, formatHkd } from '../utils/format'

export function Dashboard() {
  const { projects, clients, invoices } = useData()
  const active = projects.filter((p) => !p.isDraft && p.currentStage !== 'Lost')
  const pipelineValue = active.reduce((sum, p) => sum + p.expectedRevenueHkd, 0)
  const overdueFollowUps = projects.filter((p) => {
    if (p.isDraft || p.currentStage === 'Lost' || p.currentStage.includes('Won')) return false
    return new Date(p.followUpDeadline) < new Date()
  })
  const arOutstanding = invoices.reduce((sum, inv) => sum + inv.arOutstanding, 0)

  const stageCounts = CAPTURE_STAGE_ORDER.map((stage) => ({
    stage,
    count: projects.filter((p) => !p.isDraft && p.currentStage === stage).length,
  }))
  const maxCount = Math.max(1, ...stageCounts.map((s) => s.count))

  const recent = [...projects]
    .filter((p) => !p.isDraft)
    .sort((a, b) => b.leadDate.localeCompare(a.leadDate))
    .slice(0, 5)

  return (
    <AppShell
      title="Dashboard"
      description="High-level KPIs, follow-ups, and pipeline health"
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Active deals"
            value={String(active.length)}
            hint={`${clients.length} clients in directory`}
            icon={Briefcase}
            accent="blue"
          />
          <KpiCard
            label="Pipeline value"
            value={formatHkd(pipelineValue)}
            hint="Expected revenue (active)"
            icon={TrendingUp}
            accent="emerald"
          />
          <KpiCard
            label="Follow-ups due"
            value={String(overdueFollowUps.length)}
            hint="Past follow-up deadline"
            icon={AlertTriangle}
            accent="amber"
          />
          <KpiCard
            label="AR outstanding"
            value={formatHkd(arOutstanding)}
            hint="Open invoices"
            icon={CircleDollarSign}
            accent="rose"
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Projects by Stage"
              description="Current project distribution across the pipeline"
            />
            <CardBody className="space-y-3">
              {stageCounts.map(({ stage, count }) => (
                <div key={stage}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-slate-600">{stage}</span>
                    <span className="font-medium text-slate-800">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all"
                      style={{ width: `${(count / maxCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Follow-up alerts"
              description="Deals past their follow-up deadline"
            />
            <CardBody className="space-y-3">
              {overdueFollowUps.length === 0 ? (
                <p className="text-sm text-slate-500">No overdue follow-ups. Nice work.</p>
              ) : (
                overdueFollowUps.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{p.name}</p>
                      <p className="text-xs text-slate-500">
                        Due {formatDate(p.followUpDeadline)} · {p.primaryPic}
                      </p>
                    </div>
                    <Badge tone={stageBadgeTone(p.currentStage)}>{p.currentStage}</Badge>
                  </div>
                ))
              )}
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardHeader title="Recent activity" description="Latest pipeline entries by lead date" />
          <CardBody className="overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Project</th>
                  <th className="px-5 py-3 font-medium">PIC</th>
                  <th className="px-5 py-3 font-medium">Stage</th>
                  <th className="px-5 py-3 font-medium">Revenue</th>
                  <th className="px-5 py-3 font-medium">Lead date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 font-medium text-slate-900">{p.name}</td>
                    <td className="px-5 py-3 text-slate-600">{p.primaryPic}</td>
                    <td className="px-5 py-3">
                      <Badge tone={stageBadgeTone(p.currentStage)}>{p.currentStage}</Badge>
                    </td>
                    <td className="px-5 py-3 text-slate-700">{formatHkd(p.expectedRevenueHkd)}</td>
                    <td className="px-5 py-3 text-slate-600">{formatDate(p.leadDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardBody>
        </Card>
      </div>
    </AppShell>
  )
}

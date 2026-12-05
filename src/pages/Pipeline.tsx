import { Download, Filter, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AppShell } from '../components/layout/AppShell'
import { Badge, stageBadgeTone } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardBody } from '../components/ui/Card'
import { useData } from '../context/DataContext'
import { PIPELINE_STAGES, type PipelineStage, type QefType } from '../types'
import { exportToCsv } from '../utils/csv'
import { formatDate, formatHkd } from '../utils/format'

const QEF_TYPES: QefType[] = ['QEF', 'Non-QEF', 'Partial QEF', 'N/A']

export function Pipeline() {
  const { projects, clients } = useData()
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState<PipelineStage | 'all'>('all')
  const [qefType, setQefType] = useState<QefType | 'all'>('all')
  const [district, setDistrict] = useState('all')
  const [month, setMonth] = useState('all')
  const [pic, setPic] = useState('all')

  const liveProjects = useMemo(
    () => projects.filter((p) => !p.isDraft),
    [projects],
  )

  const districts = useMemo(
    () => [...new Set(liveProjects.map((p) => p.district))].sort(),
    [liveProjects],
  )
  const pics = useMemo(
    () => [...new Set(liveProjects.map((p) => p.primaryPic))].sort(),
    [liveProjects],
  )
  const months = useMemo(
    () =>
      [...new Set(liveProjects.map((p) => p.leadDate.slice(0, 7)))].sort().reverse(),
    [liveProjects],
  )

  const clientName = (clientId: string) => {
    const c = clients.find((x) => x.id === clientId)
    return c ? c.englishName : clientId
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return liveProjects.filter((p) => {
      if (stage !== 'all' && p.currentStage !== stage) return false
      if (qefType !== 'all' && p.qefType !== qefType) return false
      if (district !== 'all' && p.district !== district) return false
      if (pic !== 'all' && p.primaryPic !== pic) return false
      if (month !== 'all' && !p.leadDate.startsWith(month)) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.primaryPic.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q) ||
        clientName(p.clientId).toLowerCase().includes(q)
      )
    })
  }, [liveProjects, search, stage, qefType, district, pic, month, clients])

  const handleExport = () => {
    exportToCsv(
      `zero2-pipeline-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'ID',
        'Name',
        'Client',
        'District',
        'Primary PIC',
        'Stage',
        'Expected Revenue (HKD)',
        'QEF Type',
        'QEF Amount',
        'Lead Source',
        'Lead Date',
        'Follow-up Deadline',
      ],
      filtered.map((p) => [
        p.id,
        p.name,
        clientName(p.clientId),
        p.district,
        p.primaryPic,
        p.currentStage,
        p.expectedRevenueHkd,
        p.qefType,
        p.qefAmount,
        p.leadSource,
        p.leadDate,
        p.followUpDeadline,
      ]),
    )
  }

  const selectClass =
    'h-9 rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'

  return (
    <AppShell
      title="Pipeline"
      description="Interactive deal table with filters and CSV export"
      actions={
        <Button size="sm" onClick={handleExport}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      }
    >
      <div className="space-y-4">
        <Card>
          <CardBody className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Filter className="h-3.5 w-3.5" />
              Filters
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
              <div className="relative 2xl:col-span-2">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search project, client, PIC…"
                  className="h-9 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <select
                className={selectClass}
                value={stage}
                onChange={(e) => setStage(e.target.value as PipelineStage | 'all')}
              >
                <option value="all">All stages</option>
                {PIPELINE_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                className={selectClass}
                value={qefType}
                onChange={(e) => setQefType(e.target.value as QefType | 'all')}
              >
                <option value="all">All QEF types</option>
                {QEF_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                className={selectClass}
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              >
                <option value="all">All districts</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                className={selectClass}
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              >
                <option value="all">All lead months</option>
                {months.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                className={selectClass}
                value={pic}
                onChange={(e) => setPic(e.target.value)}
              >
                <option value="all">All primary PICs</option>
                {pics.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </CardBody>
        </Card>

        <Card>
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <p className="text-sm text-slate-600">
              Showing <span className="font-semibold text-slate-900">{filtered.length}</span> of{' '}
              {liveProjects.length} projects
            </p>
          </div>
          <CardBody className="overflow-x-auto p-0">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Project</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">District</th>
                  <th className="px-4 py-3 font-medium">PIC</th>
                  <th className="px-4 py-3 font-medium">Stage</th>
                  <th className="px-4 py-3 font-medium">QEF</th>
                  <th className="px-4 py-3 font-medium">Revenue</th>
                  <th className="px-4 py-3 font-medium">Follow-up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                      No projects match the current filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-blue-50/40">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{p.name}</p>
                        <p className="text-xs text-slate-500">{p.id}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{clientName(p.clientId)}</td>
                      <td className="px-4 py-3 text-slate-600">{p.district}</td>
                      <td className="px-4 py-3 text-slate-700">{p.primaryPic}</td>
                      <td className="px-4 py-3">
                        <Badge tone={stageBadgeTone(p.currentStage)}>{p.currentStage}</Badge>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{p.qefType}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {formatHkd(p.expectedRevenueHkd)}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatDate(p.followUpDeadline)}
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

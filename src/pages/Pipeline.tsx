import { Download, Filter, Plus, Search, X } from 'lucide-react'
import { useMemo, useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { ProjectSlideOver } from '../components/projects/ProjectSlideOver'
import { Badge, stageBadgeTone } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardBody } from '../components/ui/Card'
import { useData } from '../context/DataContext'
import { useNewProject } from '../context/NewProjectContext'
import {
  PIPELINE_STAGES,
  type PipelineStage,
  type Project,
  type QefType,
} from '../types'
import { exportToCsv } from '../utils/csv'
import { formatDate, formatHkd } from '../utils/format'

const QEF_TYPES: QefType[] = ['QEF', 'Non-QEF', 'Partial QEF', 'N/A']

type SortKey = 'name' | 'revenue' | 'followUp' | 'stage' | 'leadDate'

export function Pipeline() {
  const { projects, clients, upsertProject } = useData()
  const { openNewProject, canCreate } = useNewProject()
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState<PipelineStage | 'all'>('all')
  const [qefType, setQefType] = useState<QefType | 'all'>('all')
  const [district, setDistrict] = useState('all')
  const [month, setMonth] = useState('all')
  const [pic, setPic] = useState('all')
  const [sortKey, setSortKey] = useState<SortKey>('leadDate')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState<Project | null>(null)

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

  const clientById = useMemo(
    () => Object.fromEntries(clients.map((c) => [c.id, c])),
    [clients],
  )

  const clientName = (clientId: string) => clientById[clientId]?.englishName ?? clientId

  const activeFilterCount = [
    stage !== 'all',
    qefType !== 'all',
    district !== 'all',
    month !== 'all',
    pic !== 'all',
    search.trim() !== '',
  ].filter(Boolean).length

  const clearFilters = () => {
    setSearch('')
    setStage('all')
    setQefType('all')
    setDistrict('all')
    setMonth('all')
    setPic('all')
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const rows = liveProjects.filter((p) => {
      if (stage !== 'all' && p.currentStage !== stage) return false
      if (qefType !== 'all' && p.qefType !== qefType) return false
      if (district !== 'all' && p.district !== district) return false
      if (pic !== 'all' && p.primaryPic !== pic) return false
      if (month !== 'all' && !p.leadDate.startsWith(month)) return false
      if (!q) return true
      const client = clientById[p.clientId]
      return (
        p.name.toLowerCase().includes(q) ||
        p.primaryPic.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q) ||
        p.leadSource.toLowerCase().includes(q) ||
        (client?.englishName.toLowerCase().includes(q) ?? false) ||
        (client?.chineseName.toLowerCase().includes(q) ?? false)
      )
    })

    const stageIndex = (s: PipelineStage) => PIPELINE_STAGES.indexOf(s)

    rows.sort((a, b) => {
      let cmp = 0
      switch (sortKey) {
        case 'name':
          cmp = a.name.localeCompare(b.name)
          break
        case 'revenue':
          cmp = a.expectedRevenueHkd - b.expectedRevenueHkd
          break
        case 'followUp':
          cmp = a.followUpDeadline.localeCompare(b.followUpDeadline)
          break
        case 'stage':
          cmp = stageIndex(a.currentStage) - stageIndex(b.currentStage)
          break
        case 'leadDate':
        default:
          cmp = a.leadDate.localeCompare(b.leadDate)
          break
      }
      return sortDir === 'asc' ? cmp : -cmp
    })

    return rows
  }, [
    liveProjects,
    search,
    stage,
    qefType,
    district,
    pic,
    month,
    clientById,
    sortKey,
    sortDir,
  ])

  const pipelineValue = filtered.reduce((sum, p) => sum + p.expectedRevenueHkd, 0)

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
        'First Contact Date',
        'Follow-up Deadline',
        'Tender Milestones',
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
        p.firstContactDate,
        p.followUpDeadline,
        p.tenderMilestones ?? '',
      ]),
    )
  }

  const openQuickEdit = (project: Project, e?: MouseEvent) => {
    e?.stopPropagation()
    setSelectedId(project.id)
    setDraft({ ...project, tenderMilestones: project.tenderMilestones ?? '' })
  }

  const closeSlideOver = (open: boolean) => {
    if (!open) {
      setSelectedId(null)
      setDraft(null)
    }
  }

  const saveProject = () => {
    if (!draft) return
    upsertProject(draft)
    setSelectedId(null)
    setDraft(null)
  }

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir(key === 'name' || key === 'stage' ? 'asc' : 'desc')
    }
  }

  const sortHint = (key: SortKey) =>
    sortKey === key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''

  const selectClass =
    'h-9 rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'

  const overdue = (iso: string) => {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return d < today
  }

  return (
    <AppShell
      title="Pipeline"
      description="Interactive deal table with filters, CSV export, and rich project detail pages"
      actions={
        <>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button
            size="sm"
            type="button"
            onClick={openNewProject}
            disabled={!canCreate}
          >
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Visible deals
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {filtered.length}
                <span className="ml-1 text-sm font-normal text-slate-500">
                  / {liveProjects.length}
                </span>
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Filtered pipeline value
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {formatHkd(pipelineValue)}
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Mandatory stages
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {PIPELINE_STAGES.length}
              </p>
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardBody className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <Filter className="h-3.5 w-3.5" />
                Filters
                {activeFilterCount > 0 ? (
                  <Badge tone="blue">{activeFilterCount} active</Badge>
                ) : null}
              </div>
              {activeFilterCount > 0 ? (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="h-3.5 w-3.5" />
                  Clear filters
                </Button>
              ) : null}
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
              <div className="relative 2xl:col-span-2">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search project, client, PIC, lead source…"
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
              Click the project name to open the full detail page · Quick Edit keeps the slide-over
            </p>
          </div>
          <CardBody className="overflow-x-auto p-0">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="sticky top-0 border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">
                    <button type="button" className="hover:text-slate-800" onClick={() => toggleSort('name')}>
                      Project{sortHint('name')}
                    </button>
                  </th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">District</th>
                  <th className="px-4 py-3 font-medium">PIC</th>
                  <th className="px-4 py-3 font-medium">
                    <button type="button" className="hover:text-slate-800" onClick={() => toggleSort('stage')}>
                      Stage{sortHint('stage')}
                    </button>
                  </th>
                  <th className="px-4 py-3 font-medium">QEF</th>
                  <th className="px-4 py-3 font-medium">
                    <button type="button" className="hover:text-slate-800" onClick={() => toggleSort('revenue')}>
                      Revenue{sortHint('revenue')}
                    </button>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <button type="button" className="hover:text-slate-800" onClick={() => toggleSort('followUp')}>
                      Follow-up{sortHint('followUp')}
                    </button>
                  </th>
                  <th className="px-4 py-3 font-medium"> </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                      No projects match the current filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr
                      key={p.id}
                      className={`hover:bg-blue-50/40 ${selectedId === p.id ? 'bg-blue-50/60' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <Link
                          to={`/pipeline/${p.id}`}
                          className="group inline-flex flex-col rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                        >
                          <span className="font-medium text-blue-600 group-hover:underline">
                            {p.name}
                          </span>
                          <span className="text-xs text-slate-500">{p.id}</span>
                        </Link>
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
                      <td className="px-4 py-3">
                        <span
                          className={
                            overdue(p.followUpDeadline) &&
                            !p.currentStage.includes('Won') &&
                            p.currentStage !== 'Lost'
                              ? 'font-medium text-rose-600'
                              : 'text-slate-600'
                          }
                        >
                          {formatDate(p.followUpDeadline)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => openQuickEdit(p, e)}
                        >
                          Quick Edit
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </CardBody>
        </Card>
      </div>

      <ProjectSlideOver
        draft={draft}
        setDraft={setDraft}
        clients={clients}
        open={Boolean(draft)}
        onOpenChange={closeSlideOver}
        onSave={saveProject}
        description="Edit pipeline fields — changes persist to local mock storage"
      />
    </AppShell>
  )
}

import { Download, Filter, Plus, Search, Upload, X } from 'lucide-react'
import { useMemo, useState, type MouseEvent } from 'react'
import { AppShell } from '../components/layout/AppShell'
import { ProjectSlideOver } from '../components/projects/ProjectSlideOver'
import { Badge, stageBadgeTone } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardBody } from '../components/ui/Card'
import { useData } from '../context/DataContext'
import {
  DRAFT_FOCUSED_STAGES,
  PIPELINE_STAGES,
  type PipelineStage,
  type Project,
  type QefType,
} from '../types'
import { exportToCsv } from '../utils/csv'
import { formatDate, formatHkd } from '../utils/format'

const QEF_TYPES: QefType[] = ['QEF', 'Non-QEF', 'Partial QEF', 'N/A']

type SortKey = 'name' | 'revenue' | 'followUp' | 'stage' | 'leadDate'

function emptyDraft(clients: { id: string; district: string }[]): Project {
  const client = clients[0]
  const today = new Date().toISOString().slice(0, 10)
  return {
    id: 'new',
    name: '',
    clientId: client?.id ?? '',
    district: client?.district ?? '',
    primaryPic: '',
    currentStage: 'Engaged',
    expectedRevenueHkd: 0,
    qefType: 'N/A',
    qefAmount: 0,
    leadSource: '',
    leadDate: today,
    firstContactDate: today,
    followUpDeadline: today,
    tenderMilestones: '',
    isDraft: true,
  }
}

export function DraftProjects() {
  const {
    projects,
    clients,
    upsertProject,
    createProject,
    promoteDraftToPipeline,
  } = useData()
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
  const [isCreating, setIsCreating] = useState(false)

  const draftProjects = useMemo(
    () => projects.filter((p) => p.isDraft),
    [projects],
  )

  const districts = useMemo(
    () => [...new Set(draftProjects.map((p) => p.district))].sort(),
    [draftProjects],
  )
  const pics = useMemo(
    () => [...new Set(draftProjects.map((p) => p.primaryPic))].sort(),
    [draftProjects],
  )
  const months = useMemo(
    () =>
      [...new Set(draftProjects.map((p) => p.leadDate.slice(0, 7)))].sort().reverse(),
    [draftProjects],
  )

  const clientById = useMemo(
    () => Object.fromEntries(clients.map((c) => [c.id, c])),
    [clients],
  )

  const clientName = (clientId: string) => clientById[clientId]?.englishName ?? clientId

  const stageFilterOptions = useMemo(() => {
    const extras = draftProjects
      .map((p) => p.currentStage)
      .filter((s) => !DRAFT_FOCUSED_STAGES.includes(s))
    return [...new Set([...DRAFT_FOCUSED_STAGES, ...extras])]
  }, [draftProjects])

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
    const rows = draftProjects.filter((p) => {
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
    draftProjects,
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

  const draftValue = filtered.reduce((sum, p) => sum + p.expectedRevenueHkd, 0)
  const stageBreakdown = DRAFT_FOCUSED_STAGES.map((s) => ({
    stage: s,
    count: draftProjects.filter((p) => p.currentStage === s).length,
  }))

  const handleExport = () => {
    exportToCsv(
      `zero2-draft-projects-${new Date().toISOString().slice(0, 10)}.csv`,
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

  const openProject = (project: Project) => {
    setIsCreating(false)
    setSelectedId(project.id)
    setDraft({ ...project, tenderMilestones: project.tenderMilestones ?? '' })
  }

  const openCreate = () => {
    setIsCreating(true)
    setSelectedId(null)
    setDraft(emptyDraft(clients))
  }

  const closeSlideOver = (open: boolean) => {
    if (!open) {
      setSelectedId(null)
      setDraft(null)
      setIsCreating(false)
    }
  }

  const saveProject = () => {
    if (!draft || !draft.name.trim()) return
    if (isCreating || draft.id === 'new') {
      createProject({
        name: draft.name,
        clientId: draft.clientId,
        district: draft.district,
        primaryPic: draft.primaryPic,
        currentStage: draft.currentStage,
        expectedRevenueHkd: draft.expectedRevenueHkd,
        qefType: draft.qefType,
        qefAmount: draft.qefAmount,
        leadSource: draft.leadSource,
        leadDate: draft.leadDate,
        firstContactDate: draft.firstContactDate,
        followUpDeadline: draft.followUpDeadline,
        tenderMilestones: draft.tenderMilestones,
        isDraft: true,
      })
    } else {
      upsertProject({ ...draft, isDraft: draft.isDraft })
    }
    setSelectedId(null)
    setDraft(null)
    setIsCreating(false)
  }

  const promoteCurrent = () => {
    if (!draft || isCreating || draft.id === 'new') return
    const next = { ...draft, isDraft: false }
    upsertProject(next)
    promoteDraftToPipeline(draft.id)
    setSelectedId(null)
    setDraft(null)
  }

  const promoteRow = (id: string, e: MouseEvent) => {
    e.stopPropagation()
    promoteDraftToPipeline(id)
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
      title="Draft Projects"
      description="Work-in-progress deals with draft-focused stages, promote-to-pipeline, and shared slide-over"
      actions={
        <>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button size="sm" onClick={openCreate} disabled={clients.length === 0}>
            <Plus className="h-4 w-4" />
            New draft
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Visible drafts
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {filtered.length}
                <span className="ml-1 text-sm font-normal text-slate-500">
                  / {draftProjects.length}
                </span>
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Draft pipeline value
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {formatHkd(draftValue)}
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Draft-focused stages
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {DRAFT_FOCUSED_STAGES.length}
              </p>
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardBody className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Draft stage mix
            </p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {stageBreakdown.map((row) => (
                <div
                  key={row.stage}
                  className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                >
                  <p className="truncate text-[11px] text-slate-500">{row.stage}</p>
                  <p className="text-sm font-semibold text-slate-800">{row.count}</p>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <Filter className="h-3.5 w-3.5" />
                Filters
                {activeFilterCount > 0 ? (
                  <Badge tone="amber">{activeFilterCount} active</Badge>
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
                  placeholder="Search draft, client, PIC, lead source…"
                  className="h-9 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <select
                className={selectClass}
                value={stage}
                onChange={(e) => setStage(e.target.value as PipelineStage | 'all')}
              >
                <option value="all">All draft stages</option>
                {stageFilterOptions.map((s) => (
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
              Click a row to edit · Promote moves the deal into live Pipeline
            </p>
          </div>
          <CardBody className="overflow-x-auto p-0">
            <table className="w-full min-w-[1020px] text-left text-sm">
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
                  <th className="px-4 py-3 font-medium">Workflow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                      No draft projects match the current filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr
                      key={p.id}
                      className={`cursor-pointer hover:bg-amber-50/40 ${selectedId === p.id ? 'bg-amber-50/60' : ''}`}
                      onClick={() => openProject(p)}
                    >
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
                      <td className="px-4 py-3">
                        <span
                          className={
                            overdue(p.followUpDeadline)
                              ? 'font-medium text-rose-600'
                              : 'text-slate-600'
                          }
                        >
                          {formatDate(p.followUpDeadline)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => promoteRow(p.id, e)}
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Promote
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
        description={
          isCreating
            ? 'Create a draft deal — promote later when ready for live Pipeline'
            : 'Edit draft fields — promote to Pipeline when commercially ready'
        }
        stageOptions={[
          ...new Set([...DRAFT_FOCUSED_STAGES, ...(draft ? [draft.currentStage] : [])]),
        ]}
        footerExtra={
          !isCreating && draft && draft.id !== 'new' ? (
            <Button variant="secondary" size="sm" onClick={promoteCurrent}>
              <Upload className="h-3.5 w-3.5" />
              Promote to pipeline
            </Button>
          ) : null
        }
      />
    </AppShell>
  )
}

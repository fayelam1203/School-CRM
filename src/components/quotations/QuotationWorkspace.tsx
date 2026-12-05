import {
  FileStack,
  Filter,
  History,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { AppShell } from '../layout/AppShell'
import { Badge, type BadgeTone } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card, CardBody, CardHeader } from '../ui/Card'
import { Field, TextInput, TextSelect } from '../ui/Field'
import { SlideOver } from '../ui/SlideOver'
import { useData } from '../../context/DataContext'
import {
  QUOTATION_STATUSES,
  type Quotation,
  type QuotationStatus,
} from '../../types'
import { formatDate, formatHkd } from '../../utils/format'

function statusTone(status: QuotationStatus): BadgeTone {
  switch (status) {
    case 'Accepted':
      return 'green'
    case 'Sent':
      return 'blue'
    case 'Draft':
      return 'amber'
    case 'Rejected':
    case 'Superseded':
      return 'red'
    default:
      return 'slate'
  }
}

type QuoteForm = {
  projectId: string
  referenceNo: string
  status: QuotationStatus
  amount: number
  depositRequired: number
  depositReceived: number
  issueDate: string
  dueDate: string
  isOfficial: boolean
  revisionNote: string
}

function blankForm(projectId = '', isOfficial: boolean): QuoteForm {
  const today = new Date().toISOString().slice(0, 10)
  return {
    projectId,
    referenceNo: '',
    status: 'Draft',
    amount: 0,
    depositRequired: 0,
    depositReceived: 0,
    issueDate: today,
    dueDate: today,
    isOfficial,
    revisionNote: '',
  }
}

export type QuotationTrack = 'all' | 'official' | 'working'

export function QuotationWorkspace({
  track,
  title,
  description,
}: {
  track: QuotationTrack
  title: string
  description: string
}) {
  const {
    quotations,
    projects,
    clients,
    createQuotation,
    upsertQuotation,
    createQuotationRevision,
    deleteQuotation,
  } = useData()
  const lockedOfficial = track === 'official'
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<QuotationStatus | 'all'>('all')
  const [officialFilter, setOfficialFilter] = useState<'all' | 'yes' | 'no'>(
    track === 'official' ? 'yes' : track === 'working' ? 'no' : 'all',
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<QuoteForm>(() => blankForm('', lockedOfficial))
  const [revisionMode, setRevisionMode] = useState(false)

  const projectMap = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p])),
    [projects],
  )
  const clientMap = useMemo(
    () => Object.fromEntries(clients.map((c) => [c.id, c])),
    [clients],
  )

  const resolveClient = (projectId: string) => {
    const project = projectMap[projectId]
    if (!project) return null
    return clientMap[project.clientId] ?? null
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return [...quotations]
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate))
      .filter((row) => {
        if (track === 'official' && !row.isOfficial) return false
        if (track === 'working' && row.isOfficial) return false
        if (statusFilter !== 'all' && row.status !== statusFilter) return false
        if (track === 'all') {
          if (officialFilter === 'yes' && !row.isOfficial) return false
          if (officialFilter === 'no' && row.isOfficial) return false
        }
        if (!q) return true
        const project = projectMap[row.projectId]
        const client = project ? clientMap[project.clientId] : null
        return (
          row.referenceNo.toLowerCase().includes(q) ||
          project?.name.toLowerCase().includes(q) ||
          client?.englishName.toLowerCase().includes(q) ||
          client?.chineseName.toLowerCase().includes(q) ||
          false
        )
      })
  }, [
    quotations,
    search,
    statusFilter,
    officialFilter,
    projectMap,
    clientMap,
    track,
  ])

  const selected = selectedId
    ? quotations.find((q) => q.id === selectedId) ?? null
    : null

  const rollups = useMemo(() => {
    const rows = filtered.filter(
      (r) => r.status !== 'Superseded' && r.status !== 'Rejected',
    )
    const totalAmount = rows.reduce((s, r) => s + r.amount, 0)
    const totalDepositReq = rows.reduce((s, r) => s + r.depositRequired, 0)
    const totalDepositRec = rows.reduce((s, r) => s + r.depositReceived, 0)
    const totalBalance = rows.reduce((s, r) => s + r.balance, 0)
    const totalAr = rows.reduce((s, r) => s + r.arOutstanding, 0)
    return { totalAmount, totalDepositReq, totalDepositRec, totalBalance, totalAr }
  }, [filtered])

  const openCreate = () => {
    setEditingId(null)
    setRevisionMode(false)
    const defaultRef =
      lockedOfficial
        ? `OQ-${new Date().getFullYear()}-`
        : `Q-${new Date().getFullYear()}-`
    setForm({
      ...blankForm(
        projects.find((p) => !p.isDraft)?.id ?? projects[0]?.id ?? '',
        lockedOfficial,
      ),
      referenceNo: defaultRef,
    })
    setEditorOpen(true)
  }

  const openEdit = (quote: Quotation, asRevision = false) => {
    setEditingId(quote.id)
    setRevisionMode(asRevision)
    setForm({
      projectId: quote.projectId,
      referenceNo: quote.referenceNo,
      status: quote.status,
      amount: quote.amount,
      depositRequired: quote.depositRequired,
      depositReceived: quote.depositReceived,
      issueDate: quote.issueDate,
      dueDate: quote.dueDate,
      isOfficial: lockedOfficial ? true : quote.isOfficial,
      revisionNote: '',
    })
    setEditorOpen(true)
  }

  const handleSave = () => {
    if (!form.projectId || !form.referenceNo.trim()) return
    const isOfficial = lockedOfficial ? true : form.isOfficial
    if (editingId && revisionMode) {
      createQuotationRevision(editingId, {
        status: form.status,
        amount: form.amount,
        depositRequired: form.depositRequired,
        depositReceived: form.depositReceived,
        issueDate: form.issueDate,
        dueDate: form.dueDate,
        isOfficial,
        note: form.revisionNote || undefined,
      })
    } else if (editingId) {
      const existing = quotations.find((q) => q.id === editingId)
      if (!existing) return
      upsertQuotation({
        ...existing,
        projectId: form.projectId,
        referenceNo: form.referenceNo.trim(),
        status: form.status,
        amount: form.amount,
        depositRequired: form.depositRequired,
        depositReceived: form.depositReceived,
        issueDate: form.issueDate,
        dueDate: form.dueDate,
        isOfficial,
      })
    } else {
      const created = createQuotation({
        projectId: form.projectId,
        referenceNo: form.referenceNo.trim(),
        status: form.status,
        amount: form.amount,
        depositRequired: form.depositRequired,
        depositReceived: form.depositReceived,
        issueDate: form.issueDate,
        dueDate: form.dueDate,
        isOfficial,
      })
      setSelectedId(created.id)
    }
    setEditorOpen(false)
  }

  const handleDelete = () => {
    if (!editingId) return
    if (!window.confirm('Delete this quotation and its snapshot history?')) return
    deleteQuotation(editingId)
    if (selectedId === editingId) setSelectedId(null)
    setEditorOpen(false)
  }

  const selectClass =
    'h-9 rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'

  return (
    <AppShell
      title={title}
      description={description}
      actions={
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          {lockedOfficial ? 'New Official Quotation' : 'New Quotation'}
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {[
            { label: 'Quoted amount', value: formatHkd(rollups.totalAmount) },
            { label: 'Deposit required', value: formatHkd(rollups.totalDepositReq) },
            { label: 'Deposit received', value: formatHkd(rollups.totalDepositRec) },
            { label: 'Balance due', value: formatHkd(rollups.totalBalance) },
            { label: 'AR outstanding', value: formatHkd(rollups.totalAr) },
          ].map((kpi) => (
            <Card key={kpi.label}>
              <CardBody className="py-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  {kpi.label}
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{kpi.value}</p>
              </CardBody>
            </Card>
          ))}
        </div>

        <Card>
          <CardBody className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Filter className="h-3.5 w-3.5" />
              Filters
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <div className="relative md:col-span-2">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search reference, project, client…"
                  className="h-9 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <select
                className={selectClass}
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as QuotationStatus | 'all')
                }
              >
                <option value="all">All statuses</option>
                {QUOTATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {track === 'all' ? (
                <select
                  className={selectClass}
                  value={officialFilter}
                  onChange={(e) =>
                    setOfficialFilter(e.target.value as 'all' | 'yes' | 'no')
                  }
                >
                  <option value="all">All quotation types</option>
                  <option value="no">Working quotations</option>
                  <option value="yes">Official only</option>
                </select>
              ) : (
                <div className="flex h-9 items-center rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-600">
                  {lockedOfficial ? 'Official track only' : 'Working track only'}
                </div>
              )}
            </div>
          </CardBody>
        </Card>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)]">
          <Card className="min-w-0">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <p className="text-sm text-slate-600">
                Showing{' '}
                <span className="font-semibold text-slate-900">{filtered.length}</span>{' '}
                {lockedOfficial ? 'official quotations' : 'quotations'}
              </p>
            </div>
            <CardBody className="overflow-x-auto p-0">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Reference</th>
                    <th className="px-4 py-3 font-medium">Project / Client</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Rev</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                        No quotations match the current filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((row) => {
                      const project = projectMap[row.projectId]
                      const client = resolveClient(row.projectId)
                      const active = selectedId === row.id
                      return (
                        <tr
                          key={row.id}
                          className={`cursor-pointer ${active ? 'bg-blue-50/70' : 'hover:bg-blue-50/40'}`}
                          onClick={() => setSelectedId(row.id)}
                        >
                          <td className="px-4 py-3">
                            <p className="font-medium text-slate-900">{row.referenceNo}</p>
                            <p className="text-xs text-slate-500">
                              {row.isOfficial ? 'Official' : 'Working'} ·{' '}
                              {formatDate(row.issueDate)}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-slate-800">{project?.name ?? row.projectId}</p>
                            <p className="text-xs text-slate-500">
                              {client?.englishName ?? '—'}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <Badge tone={statusTone(row.status)}>{row.status}</Badge>
                          </td>
                          <td className="px-4 py-3 text-slate-700">v{row.revision}</td>
                          <td className="px-4 py-3 font-medium text-slate-800">
                            {formatHkd(row.amount)}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {formatHkd(row.balance)}
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </CardBody>
          </Card>

          <Card className="min-h-[420px] min-w-0">
            {selected ? (
              <>
                <CardHeader
                  title={selected.referenceNo}
                  description={`Revision v${selected.revision} · linked to project & client`}
                  action={
                    <div className="flex shrink-0 flex-wrap justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEdit(selected, true)}
                      >
                        <FileStack className="h-4 w-4" />
                        New rev
                      </Button>
                      <Button size="sm" onClick={() => openEdit(selected, false)}>
                        Edit
                      </Button>
                    </div>
                  }
                />
                <CardBody className="space-y-5">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-slate-500">Project</p>
                      <p className="font-medium text-slate-900">
                        {projectMap[selected.projectId]?.name ?? selected.projectId}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Client</p>
                      <p className="font-medium text-slate-900">
                        {resolveClient(selected.projectId)?.englishName ?? '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Status</p>
                      <Badge tone={statusTone(selected.status)}>{selected.status}</Badge>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Type</p>
                      <p className="font-medium text-slate-800">
                        {selected.isOfficial ? 'Official quotation' : 'Working quotation'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Amount</p>
                      <p className="font-semibold text-slate-900">
                        {formatHkd(selected.amount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Deposit required</p>
                      <p className="font-medium text-slate-800">
                        {formatHkd(selected.depositRequired)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Deposit received</p>
                      <p className="font-medium text-slate-800">
                        {formatHkd(selected.depositReceived)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Balance / AR</p>
                      <p className="font-medium text-slate-800">
                        {formatHkd(selected.balance)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Issue date</p>
                      <p className="text-slate-800">{formatDate(selected.issueDate)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Due date</p>
                      <p className="text-slate-800">{formatDate(selected.dueDate)}</p>
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <History className="h-3.5 w-3.5" />
                      Snapshot log
                    </div>
                    {selected.snapshots.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-sm text-slate-500">
                        No prior revisions yet. Use “New rev” to archive the current state and bump
                        the revision.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {selected.snapshots.map((snap) => (
                          <li
                            key={`${snap.revision}-${snap.snapshotAt}`}
                            className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-medium text-slate-800">
                                v{snap.revision} · {formatHkd(snap.amount)}
                              </p>
                              <Badge tone={statusTone(snap.status)}>{snap.status}</Badge>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              Archived {formatDate(snap.snapshotAt.slice(0, 10))}
                              {snap.note ? ` — ${snap.note}` : ''}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              Deposit {formatHkd(snap.depositReceived)} /{' '}
                              {formatHkd(snap.depositRequired)} · Balance{' '}
                              {formatHkd(snap.balance)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </CardBody>
              </>
            ) : (
              <CardBody className="flex h-full min-h-[420px] flex-col items-center justify-center text-center text-slate-500">
                <FileStack className="mb-3 h-8 w-8 text-slate-300" />
                <p className="text-sm font-medium text-slate-700">Select a quotation</p>
                <p className="mt-1 max-w-xs text-xs">
                  Detail pane shows linked project/client, financials, and revision snapshot history.
                </p>
              </CardBody>
            )}
          </Card>
        </div>
      </div>

      <SlideOver
        open={editorOpen}
        onOpenChange={setEditorOpen}
        title={
          editingId
            ? revisionMode
              ? 'Create new revision'
              : lockedOfficial
                ? 'Edit official quotation'
                : 'Edit quotation'
            : lockedOfficial
              ? 'New official quotation'
              : 'New quotation'
        }
        description={
          revisionMode
            ? 'Current values are snapshotted into the revision log before applying changes'
            : lockedOfficial
              ? 'Official track — issued commercial quotes with revision history'
              : 'Linked to a pipeline project; client is resolved via the project'
        }
        footer={
          <>
            {editingId && !revisionMode ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDelete}
                className="mr-auto text-rose-700"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            ) : null}
            <Button variant="outline" size="sm" onClick={() => setEditorOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave}>
              {revisionMode ? 'Save revision' : 'Save quotation'}
            </Button>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Project" className="sm:col-span-2">
            <TextSelect
              value={form.projectId}
              disabled={revisionMode}
              onChange={(e) => setForm((f) => ({ ...f, projectId: e.target.value }))}
            >
              <option value="">Select project…</option>
              {projects.map((p) => {
                const client = clientMap[p.clientId]
                return (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {client ? ` · ${client.englishName}` : ''}
                    {p.isDraft ? ' (draft)' : ''}
                  </option>
                )
              })}
            </TextSelect>
          </Field>
          <Field label="Reference no." className="sm:col-span-2">
            <TextInput
              value={form.referenceNo}
              disabled={revisionMode}
              onChange={(e) => setForm((f) => ({ ...f, referenceNo: e.target.value }))}
              placeholder={lockedOfficial ? 'OQ-2026-00X' : 'Q-2026-00X'}
            />
          </Field>
          <Field label="Status">
            <TextSelect
              value={form.status}
              onChange={(e) =>
                setForm((f) => ({ ...f, status: e.target.value as QuotationStatus }))
              }
            >
              {QUOTATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </TextSelect>
          </Field>
          <Field label="Official quotation">
            {lockedOfficial ? (
              <TextInput disabled value="Official" />
            ) : (
              <TextSelect
                value={form.isOfficial ? 'yes' : 'no'}
                onChange={(e) =>
                  setForm((f) => ({ ...f, isOfficial: e.target.value === 'yes' }))
                }
              >
                <option value="no">Working</option>
                <option value="yes">Official</option>
              </TextSelect>
            )}
          </Field>
          <Field label="Amount (HKD)">
            <TextInput
              type="number"
              min={0}
              value={form.amount}
              onChange={(e) =>
                setForm((f) => ({ ...f, amount: Number(e.target.value) || 0 }))
              }
            />
          </Field>
          <Field label="Deposit required">
            <TextInput
              type="number"
              min={0}
              value={form.depositRequired}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  depositRequired: Number(e.target.value) || 0,
                }))
              }
            />
          </Field>
          <Field label="Deposit received">
            <TextInput
              type="number"
              min={0}
              value={form.depositReceived}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  depositReceived: Number(e.target.value) || 0,
                }))
              }
            />
          </Field>
          <Field label="Balance (auto)">
            <TextInput
              disabled
              value={Math.max(0, form.amount - form.depositReceived)}
            />
          </Field>
          <Field label="Issue date">
            <TextInput
              type="date"
              value={form.issueDate}
              onChange={(e) => setForm((f) => ({ ...f, issueDate: e.target.value }))}
            />
          </Field>
          <Field label="Due date">
            <TextInput
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
            />
          </Field>
          {revisionMode ? (
            <Field label="Revision note" className="sm:col-span-2">
              <TextInput
                value={form.revisionNote}
                onChange={(e) =>
                  setForm((f) => ({ ...f, revisionNote: e.target.value }))
                }
                placeholder="Why this revision?"
              />
            </Field>
          ) : null}
        </div>
      </SlideOver>
    </AppShell>
  )
}

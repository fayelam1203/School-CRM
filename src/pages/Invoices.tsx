import {
  AlertTriangle,
  Clock3,
  Filter,
  Plus,
  Receipt,
  Search,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { AppShell } from '../components/layout/AppShell'
import { Badge, type BadgeTone } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Field, TextInput, TextSelect, TextTextarea } from '../components/ui/Field'
import { SlideOver } from '../components/ui/SlideOver'
import { useData } from '../context/DataContext'
import {
  INVOICE_STATUSES,
  daysUntilDue,
  resolveInvoiceStatus,
  type Invoice,
  type InvoiceStatus,
} from '../types'
import { formatDate, formatHkd } from '../utils/format'

function statusTone(status: InvoiceStatus): BadgeTone {
  switch (status) {
    case 'Settled':
      return 'green'
    case 'Issued':
      return 'blue'
    case 'Overdue':
      return 'red'
    case 'Cancelled':
      return 'slate'
    default:
      return 'slate'
  }
}

function countdownLabel(dueDate: string, status: InvoiceStatus): {
  text: string
  tone: BadgeTone
} | null {
  if (status === 'Settled' || status === 'Cancelled') return null
  const days = daysUntilDue(dueDate)
  if (days == null) return null
  if (days < 0) {
    return { text: `Overdue ${Math.abs(days)}d`, tone: 'red' }
  }
  if (days === 0) {
    return { text: 'Due today', tone: 'amber' }
  }
  if (days <= 7) {
    return { text: `Due in ${days}d`, tone: 'amber' }
  }
  return { text: `Due in ${days}d`, tone: 'blue' }
}

type InvoiceForm = {
  projectId: string
  referenceNo: string
  status: InvoiceStatus
  amount: number
  depositRequired: number
  depositReceived: number
  issueDate: string
  dueDate: string
  notes: string
}

function blankForm(projectId = ''): InvoiceForm {
  const today = new Date().toISOString().slice(0, 10)
  return {
    projectId,
    referenceNo: `INV-${new Date().getFullYear()}-`,
    status: 'Issued',
    amount: 0,
    depositRequired: 0,
    depositReceived: 0,
    issueDate: today,
    dueDate: today,
    notes: '',
  }
}

export function Invoices() {
  const {
    invoices,
    projects,
    clients,
    createInvoice,
    upsertInvoice,
    deleteInvoice,
  } = useData()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all' | 'live-overdue'>(
    'all',
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<InvoiceForm>(blankForm)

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

  const enriched = useMemo(
    () =>
      invoices.map((inv) => ({
        ...inv,
        displayStatus: resolveInvoiceStatus(inv),
      })),
    [invoices],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return [...enriched]
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate))
      .filter((row) => {
        if (statusFilter === 'live-overdue' && row.displayStatus !== 'Overdue') return false
        if (
          statusFilter !== 'all' &&
          statusFilter !== 'live-overdue' &&
          row.displayStatus !== statusFilter &&
          row.status !== statusFilter
        ) {
          return false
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
  }, [enriched, search, statusFilter, projectMap, clientMap])

  const selected = selectedId
    ? enriched.find((i) => i.id === selectedId) ?? null
    : null

  const rollups = useMemo(() => {
    const live = filtered.filter((r) => r.displayStatus !== 'Cancelled')
    const totalAmount = live.reduce((s, r) => s + r.amount, 0)
    const totalDepositReq = live.reduce((s, r) => s + r.depositRequired, 0)
    const totalDepositRec = live.reduce((s, r) => s + r.depositReceived, 0)
    const totalBalance = live.reduce((s, r) => s + r.balance, 0)
    const totalAr = live.reduce((s, r) => s + r.arOutstanding, 0)
    const overdueCount = live.filter((r) => r.displayStatus === 'Overdue').length
    return {
      totalAmount,
      totalDepositReq,
      totalDepositRec,
      totalBalance,
      totalAr,
      overdueCount,
    }
  }, [filtered])

  const openCreate = () => {
    setEditingId(null)
    setForm(blankForm(projects.find((p) => !p.isDraft)?.id ?? projects[0]?.id ?? ''))
    setEditorOpen(true)
  }

  const openEdit = (invoice: Invoice) => {
    setEditingId(invoice.id)
    setForm({
      projectId: invoice.projectId,
      referenceNo: invoice.referenceNo,
      status: invoice.status === 'Overdue' ? 'Issued' : invoice.status,
      amount: invoice.amount,
      depositRequired: invoice.depositRequired,
      depositReceived: invoice.depositReceived,
      issueDate: invoice.issueDate,
      dueDate: invoice.dueDate,
      notes: invoice.notes ?? '',
    })
    setEditorOpen(true)
  }

  const handleSave = () => {
    if (!form.projectId || !form.referenceNo.trim()) return
    if (editingId) {
      const existing = invoices.find((i) => i.id === editingId)
      if (!existing) return
      upsertInvoice({
        ...existing,
        projectId: form.projectId,
        referenceNo: form.referenceNo.trim(),
        status: form.status,
        amount: form.amount,
        depositRequired: form.depositRequired,
        depositReceived: form.depositReceived,
        issueDate: form.issueDate,
        dueDate: form.dueDate,
        notes: form.notes.trim(),
      })
    } else {
      const created = createInvoice({
        projectId: form.projectId,
        referenceNo: form.referenceNo.trim(),
        status: form.status,
        amount: form.amount,
        depositRequired: form.depositRequired,
        depositReceived: form.depositReceived,
        issueDate: form.issueDate,
        dueDate: form.dueDate,
        notes: form.notes.trim(),
      })
      setSelectedId(created.id)
    }
    setEditorOpen(false)
  }

  const handleDelete = () => {
    if (!editingId) return
    if (!window.confirm('Delete this invoice?')) return
    deleteInvoice(editingId)
    if (selectedId === editingId) setSelectedId(null)
    setEditorOpen(false)
  }

  const selectClass =
    'h-9 rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'

  return (
    <AppShell
      title="Invoices"
      description="Issued, settled, and overdue tracking with deposit / balance / AR rollups"
      actions={
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Invoice
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          {[
            { label: 'Invoiced amount', value: formatHkd(rollups.totalAmount) },
            { label: 'Deposit required', value: formatHkd(rollups.totalDepositReq) },
            { label: 'Deposit received', value: formatHkd(rollups.totalDepositRec) },
            { label: 'Balance due', value: formatHkd(rollups.totalBalance) },
            { label: 'AR outstanding', value: formatHkd(rollups.totalAr) },
            {
              label: 'Overdue count',
              value: String(rollups.overdueCount),
              warn: rollups.overdueCount > 0,
            },
          ].map((kpi) => (
            <Card key={kpi.label}>
              <CardBody className="py-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  {kpi.label}
                </p>
                <p
                  className={`mt-1 text-lg font-semibold ${
                    'warn' in kpi && kpi.warn ? 'text-rose-700' : 'text-slate-900'
                  }`}
                >
                  {kpi.value}
                </p>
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
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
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
                  setStatusFilter(
                    e.target.value as InvoiceStatus | 'all' | 'live-overdue',
                  )
                }
              >
                <option value="all">All statuses</option>
                <option value="live-overdue">Live overdue</option>
                {INVOICE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </CardBody>
        </Card>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)]">
          <Card className="min-w-0">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <p className="text-sm text-slate-600">
                Showing{' '}
                <span className="font-semibold text-slate-900">{filtered.length}</span> invoices
              </p>
            </div>
            <CardBody className="overflow-x-auto p-0">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Reference</th>
                    <th className="px-4 py-3 font-medium">Project / Client</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Countdown</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">AR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                        No invoices match the current filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((row) => {
                      const project = projectMap[row.projectId]
                      const client = resolveClient(row.projectId)
                      const active = selectedId === row.id
                      const countdown = countdownLabel(row.dueDate, row.displayStatus)
                      return (
                        <tr
                          key={row.id}
                          className={`cursor-pointer ${
                            row.displayStatus === 'Overdue'
                              ? active
                                ? 'bg-rose-50'
                                : 'bg-rose-50/40 hover:bg-rose-50/70'
                              : active
                                ? 'bg-blue-50/70'
                                : 'hover:bg-blue-50/40'
                          }`}
                          onClick={() => setSelectedId(row.id)}
                        >
                          <td className="px-4 py-3">
                            <p className="font-medium text-slate-900">{row.referenceNo}</p>
                            <p className="text-xs text-slate-500">
                              Issued {formatDate(row.issueDate)}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-slate-800">{project?.name ?? row.projectId}</p>
                            <p className="text-xs text-slate-500">
                              {client?.englishName ?? '—'}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <Badge tone={statusTone(row.displayStatus)}>
                              {row.displayStatus}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            {countdown ? (
                              <Badge tone={countdown.tone}>
                                <span className="inline-flex items-center gap-1">
                                  {countdown.tone === 'red' ? (
                                    <AlertTriangle className="h-3 w-3" />
                                  ) : (
                                    <Clock3 className="h-3 w-3" />
                                  )}
                                  {countdown.text}
                                </span>
                              </Badge>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-800">
                            {formatHkd(row.amount)}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {formatHkd(row.arOutstanding)}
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
                  description={`Due ${formatDate(selected.dueDate)}`}
                  action={
                    <Button size="sm" onClick={() => openEdit(selected)}>
                      Edit
                    </Button>
                  }
                />
                <CardBody className="space-y-5">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={statusTone(selected.displayStatus)}>
                      {selected.displayStatus}
                    </Badge>
                    {countdownLabel(selected.dueDate, selected.displayStatus) ? (
                      <Badge
                        tone={
                          countdownLabel(selected.dueDate, selected.displayStatus)!.tone
                        }
                      >
                        {countdownLabel(selected.dueDate, selected.displayStatus)!.text}
                      </Badge>
                    ) : null}
                  </div>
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
                      <p className="text-xs text-slate-500">Balance</p>
                      <p className="font-medium text-slate-800">
                        {formatHkd(selected.balance)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">AR outstanding</p>
                      <p className="font-semibold text-slate-900">
                        {formatHkd(selected.arOutstanding)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Issue date</p>
                      <p className="text-slate-800">{formatDate(selected.issueDate)}</p>
                    </div>
                  </div>
                  {selected.notes ? (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Notes
                      </p>
                      <p className="mt-1 text-sm text-slate-700">{selected.notes}</p>
                    </div>
                  ) : null}
                </CardBody>
              </>
            ) : (
              <CardBody className="flex h-full min-h-[420px] flex-col items-center justify-center text-center text-slate-500">
                <Receipt className="mb-3 h-8 w-8 text-slate-300" />
                <p className="text-sm font-medium text-slate-700">Select an invoice</p>
                <p className="mt-1 max-w-xs text-xs">
                  Detail pane shows deposit / balance / AR and due-date countdown.
                </p>
              </CardBody>
            )}
          </Card>
        </div>
      </div>

      <SlideOver
        open={editorOpen}
        onOpenChange={setEditorOpen}
        title={editingId ? 'Edit invoice' : 'New invoice'}
        description="Amounts auto-compute balance and AR; overdue is derived from due date when Issued"
        footer={
          <>
            {editingId ? (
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
              Save invoice
            </Button>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Project" className="sm:col-span-2">
            <TextSelect
              value={form.projectId}
              onChange={(e) => setForm((f) => ({ ...f, projectId: e.target.value }))}
            >
              <option value="">Select project…</option>
              {projects.map((p) => {
                const client = clientMap[p.clientId]
                return (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {client ? ` · ${client.englishName}` : ''}
                  </option>
                )
              })}
            </TextSelect>
          </Field>
          <Field label="Reference no." className="sm:col-span-2">
            <TextInput
              value={form.referenceNo}
              onChange={(e) => setForm((f) => ({ ...f, referenceNo: e.target.value }))}
              placeholder="INV-2026-00X"
            />
          </Field>
          <Field label="Status">
            <TextSelect
              value={form.status}
              onChange={(e) =>
                setForm((f) => ({ ...f, status: e.target.value as InvoiceStatus }))
              }
            >
              {INVOICE_STATUSES.filter((s) => s !== 'Overdue').map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
              <option value="Overdue">Overdue (manual)</option>
            </TextSelect>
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
          <Field label="Notes" className="sm:col-span-2">
            <TextTextarea
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Billing notes…"
            />
          </Field>
        </div>
      </SlideOver>
    </AppShell>
  )
}

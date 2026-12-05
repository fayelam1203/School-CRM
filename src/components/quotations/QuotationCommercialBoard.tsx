import { Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, type BadgeTone } from '../ui/Badge'
import { Card, CardBody } from '../ui/Card'
import {
  LIVE_QUOTATION_STATUSES,
  QUOTATION_STATUSES,
  formatReceivedOrNa,
  type ArStatusFilter,
  type DepositStatusFilter,
  type Quotation,
  type QuotationStatus,
} from '../../types'
import { formatHkd } from '../../utils/format'
import type { Client, Project } from '../../types'

function statusPillClass(status: QuotationStatus): string {
  switch (status) {
    case 'Live':
      return 'bg-blue-600 text-white'
    case 'Accepted':
      return 'bg-emerald-600 text-white'
    case 'Sent':
      return 'bg-sky-600 text-white'
    case 'Draft':
      return 'bg-amber-500 text-white'
    case 'Rejected':
      return 'bg-rose-600 text-white'
    case 'Superseded':
      return 'bg-slate-500 text-white'
    default:
      return 'bg-slate-500 text-white'
  }
}

function depositBucket(row: Quotation): DepositStatusFilter {
  if (!row.depositRequired || row.depositRequired <= 0) return 'na'
  if (row.depositReceived <= 0) return 'outstanding'
  if (row.depositOutstanding <= 0) return 'received'
  return 'partial'
}

function arBucket(row: Quotation): ArStatusFilter {
  return row.arOutstanding > 0 ? 'outstanding' : 'cleared'
}

export function QuotationCommercialBoard({
  quotations,
  projects,
  clients,
  onOpenQuote,
  onFilteredChange,
}: {
  quotations: Quotation[]
  projects: Project[]
  clients: Client[]
  onOpenQuote: (quote: Quotation) => void
  onFilteredChange?: (rows: Quotation[]) => void
}) {
  const projectMap = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p])),
    [projects],
  )
  const clientMap = useMemo(
    () => Object.fromEntries(clients.map((c) => [c.id, c])),
    [clients],
  )

  const schools = useMemo(() => {
    const ids = new Set(
      quotations
        .map((q) => projectMap[q.projectId]?.clientId)
        .filter(Boolean) as string[],
    )
    return [...ids]
      .map((id) => clientMap[id])
      .filter(Boolean)
      .sort((a, b) =>
        (a.chineseName || a.englishName).localeCompare(
          b.chineseName || b.englishName,
          'zh-HK',
        ),
      )
  }, [quotations, projectMap, clientMap])

  const pics = useMemo(
    () =>
      [
        ...new Set(
          quotations
            .map((q) => projectMap[q.projectId]?.primaryPic)
            .filter(Boolean) as string[],
        ),
      ].sort(),
    [quotations, projectMap],
  )

  const [search, setSearch] = useState('')
  const [statusSelected, setStatusSelected] = useState<QuotationStatus[]>([
    'Live',
    'Draft',
    'Sent',
    'Accepted',
  ])
  const [statusOpen, setStatusOpen] = useState(false)
  const statusRef = useRef<HTMLDivElement>(null)
  const [schoolId, setSchoolId] = useState('all')
  const [pic, setPic] = useState('all')
  const [issueFrom, setIssueFrom] = useState('')
  const [issueTo, setIssueTo] = useState('')
  const [minAmount, setMinAmount] = useState('')
  const [maxAmount, setMaxAmount] = useState('')
  const [depositStatus, setDepositStatus] = useState<DepositStatusFilter>('any')
  const [arStatus, setArStatus] = useState<ArStatusFilter>('any')

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!statusRef.current?.contains(e.target as Node)) setStatusOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const toggleStatus = (status: QuotationStatus) => {
    setStatusSelected((prev) =>
      prev.includes(status)
        ? prev.filter((s) => s !== status)
        : [...prev, status],
    )
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const min = minAmount === '' ? null : Number(minAmount)
    const max = maxAmount === '' ? null : Number(maxAmount)

    return [...quotations]
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate))
      .filter((row) => {
        if (statusSelected.length > 0 && !statusSelected.includes(row.status)) {
          return false
        }
        const project = projectMap[row.projectId]
        const client = project ? clientMap[project.clientId] : null
        if (schoolId !== 'all' && project?.clientId !== schoolId) return false
        if (pic !== 'all' && project?.primaryPic !== pic) return false
        if (issueFrom && row.issueDate < issueFrom) return false
        if (issueTo && row.issueDate > issueTo) return false
        if (min != null && !Number.isNaN(min) && row.amount < min) return false
        if (max != null && !Number.isNaN(max) && row.amount > max) return false
        if (depositStatus !== 'any' && depositBucket(row) !== depositStatus) {
          return false
        }
        if (arStatus !== 'any' && arBucket(row) !== arStatus) return false
        if (!q) return true
        return (
          row.referenceNo.toLowerCase().includes(q) ||
          (project?.name.toLowerCase().includes(q) ?? false) ||
          (client?.englishName.toLowerCase().includes(q) ?? false) ||
          (client?.chineseName.toLowerCase().includes(q) ?? false)
        )
      })
  }, [
    quotations,
    search,
    statusSelected,
    schoolId,
    pic,
    issueFrom,
    issueTo,
    minAmount,
    maxAmount,
    depositStatus,
    arStatus,
    projectMap,
    clientMap,
  ])

  useEffect(() => {
    onFilteredChange?.(filtered)
  }, [filtered, onFilteredChange])

  const kpis = useMemo(() => {
    const liveRows = filtered.filter((r) =>
      LIVE_QUOTATION_STATUSES.includes(r.status),
    )
    return {
      liveAmount: liveRows.reduce((s, r) => s + r.amount, 0),
      depositRequired: liveRows.reduce((s, r) => s + r.depositRequired, 0),
      depositReceived: liveRows.reduce((s, r) => s + r.depositReceived, 0),
      depositOutstanding: liveRows.reduce((s, r) => s + r.depositOutstanding, 0),
      balanceReceived: liveRows.reduce((s, r) => s + r.balanceReceived, 0),
      balanceOutstanding: liveRows.reduce(
        (s, r) => s + r.balanceOutstanding,
        0,
      ),
      totalAr: liveRows.reduce((s, r) => s + r.arOutstanding, 0),
      liveCount: liveRows.length,
    }
  }, [filtered])

  const selectClass =
    'h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20'
  const inputClass =
    'h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20'
  const labelClass =
    'mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500'

  const kpiCards: Array<{ label: string; value: string }> = [
    { label: 'Live Quotation Amount', value: formatHkd(kpis.liveAmount) },
    { label: 'Deposit Required', value: formatHkd(kpis.depositRequired) },
    { label: 'Deposit Received', value: formatHkd(kpis.depositReceived) },
    { label: 'Deposit Outstanding', value: formatHkd(kpis.depositOutstanding) },
    {
      label: 'Balance Payment Received',
      value: formatHkd(kpis.balanceReceived),
    },
    {
      label: 'Remaining Balance Outstanding',
      value: formatHkd(kpis.balanceOutstanding),
    },
    { label: 'Total AR Outstanding', value: formatHkd(kpis.totalAr) },
    { label: 'Live Quotations', value: String(kpis.liveCount) },
  ]

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.label}>
            <CardBody className="py-4">
              <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
              <p className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                {kpi.value}
              </p>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card>
        <CardBody className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Filter quotations
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Refine the commercial and accounts receivable view.
              </p>
            </div>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
              {filtered.length} records
            </span>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search quotation number, school or project."
              className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div ref={statusRef} className="relative">
              <span className={labelClass}>Status</span>
              <button
                type="button"
                className={`${selectClass} flex items-center justify-between text-left`}
                onClick={() => setStatusOpen((o) => !o)}
              >
                <span>
                  {statusSelected.length === 0
                    ? 'No statuses selected'
                    : statusSelected.length === QUOTATION_STATUSES.length
                      ? 'All statuses'
                      : `${statusSelected.length} statuses selected`}
                </span>
              </button>
              {statusOpen ? (
                <div className="absolute z-20 mt-1 w-full rounded-md border border-slate-200 bg-white p-2 shadow-lg">
                  {QUOTATION_STATUSES.map((status) => (
                    <label
                      key={status}
                      className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        checked={statusSelected.includes(status)}
                        onChange={() => toggleStatus(status)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      {status}
                    </label>
                  ))}
                </div>
              ) : null}
            </div>

            <div>
              <span className={labelClass}>School</span>
              <select
                className={selectClass}
                value={schoolId}
                onChange={(e) => setSchoolId(e.target.value)}
              >
                <option value="all">All Schools</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.chineseName || s.englishName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className={labelClass}>Primary PIC</span>
              <select
                className={selectClass}
                value={pic}
                onChange={(e) => setPic(e.target.value)}
              >
                <option value="all">All Primary PICs</option>
                {pics.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className={labelClass}>Issue From</span>
                <input
                  type="date"
                  className={inputClass}
                  value={issueFrom}
                  onChange={(e) => setIssueFrom(e.target.value)}
                />
              </div>
              <div>
                <span className={labelClass}>Issue To</span>
                <input
                  type="date"
                  className={inputClass}
                  value={issueTo}
                  onChange={(e) => setIssueTo(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className={labelClass}>Min Amount</span>
                <input
                  type="number"
                  min={0}
                  placeholder="0"
                  className={inputClass}
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                />
              </div>
              <div>
                <span className={labelClass}>Max Amount</span>
                <input
                  type="number"
                  min={0}
                  placeholder="—"
                  className={inputClass}
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                />
              </div>
            </div>

            <div>
              <span className={labelClass}>Deposit status</span>
              <select
                className={selectClass}
                value={depositStatus}
                onChange={(e) =>
                  setDepositStatus(e.target.value as DepositStatusFilter)
                }
              >
                <option value="any">Any deposit status</option>
                <option value="outstanding">Deposit outstanding</option>
                <option value="partial">Partial deposit</option>
                <option value="received">Deposit received</option>
                <option value="na">N/A</option>
              </select>
            </div>

            <div>
              <span className={labelClass}>AR status</span>
              <select
                className={selectClass}
                value={arStatus}
                onChange={(e) => setArStatus(e.target.value as ArStatusFilter)}
              >
                <option value="any">Any AR status</option>
                <option value="outstanding">AR outstanding</option>
                <option value="cleared">AR cleared</option>
              </select>
            </div>
          </div>
        </CardBody>
      </Card>

      <Card className="overflow-hidden">
        <CardBody className="overflow-x-auto p-0">
          <table className="w-full min-w-[1280px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-3 font-medium">Quotation</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 font-medium">School</th>
                <th className="px-3 py-3 font-medium">Project</th>
                <th className="px-3 py-3 font-medium">Primary PIC</th>
                <th className="px-3 py-3 font-medium">Issue Date</th>
                <th className="px-3 py-3 font-medium">Amount</th>
                <th className="px-3 py-3 font-medium">Deposit Required</th>
                <th className="px-3 py-3 font-medium">Deposit Received</th>
                <th className="px-3 py-3 font-medium">Deposit Outstanding</th>
                <th className="px-3 py-3 font-medium">Balance Received</th>
                <th className="px-3 py-3 font-medium">Balance Outstanding</th>
                <th className="px-3 py-3 font-medium">Total AR</th>
                <th className="px-3 py-3 font-medium">Revision Of</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={14}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    No quotations match the current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const project = projectMap[row.projectId]
                  const client = project
                    ? clientMap[project.clientId]
                    : null
                  const schoolLabel = client
                    ? `${client.chineseName || '—'} — ${client.englishName || '—'}`
                    : '—'
                  return (
                    <tr key={row.id} className="hover:bg-blue-50/30">
                      <td className="whitespace-nowrap px-3 py-3">
                        <button
                          type="button"
                          className="font-medium text-blue-600 hover:underline"
                          onClick={() => onOpenQuote(row)}
                        >
                          {row.referenceNo}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusPillClass(row.status)}`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="min-w-[200px] max-w-[260px] px-3 py-3">
                        <Link
                          to="/clients"
                          className="block text-blue-600 hover:underline"
                          title={schoolLabel}
                        >
                          {schoolLabel}
                        </Link>
                      </td>
                      <td className="min-w-[160px] max-w-[220px] px-3 py-3">
                        {project ? (
                          <Link
                            to={
                              project.isDraft
                                ? '/draft-projects'
                                : `/pipeline/${project.id}`
                            }
                            className="block text-blue-600 hover:underline"
                          >
                            {project.name}
                          </Link>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                        {project?.primaryPic ?? '—'}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">
                        {row.issueDate}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-medium tabular-nums text-slate-800">
                        {formatHkd(row.amount)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">
                        {formatHkd(row.depositRequired)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">
                        {formatReceivedOrNa(row.depositReceived, formatHkd)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">
                        {formatHkd(row.depositOutstanding)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">
                        {formatReceivedOrNa(row.balanceReceived, formatHkd)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">
                        {formatHkd(row.balanceOutstanding)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-medium tabular-nums text-slate-800">
                        {formatHkd(row.arOutstanding)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-slate-500">
                        {row.revisionOf ? (
                          <span className="text-blue-600">{row.revisionOf}</span>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </CardBody>
      </Card>
    </div>
  )
}

/** Soft badge tone for workspace / official views. */
export function quotationStatusTone(status: QuotationStatus): BadgeTone {
  switch (status) {
    case 'Accepted':
    case 'Live':
      return status === 'Live' ? 'blue' : 'green'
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

export function QuotationStatusBadge({ status }: { status: QuotationStatus }) {
  return <Badge tone={quotationStatusTone(status)}>{status}</Badge>
}

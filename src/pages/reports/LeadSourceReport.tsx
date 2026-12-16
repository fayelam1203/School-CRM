import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { ReportBackBar } from '../../components/reports/ReportPageChrome'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextInput, TextSelect } from '../../components/ui/Field'
import {
  LEAD_SOURCE_EVENTS,
  LEAD_SOURCE_KEYS,
  LEAD_SOURCE_LABELS,
  LEAD_SOURCE_PARTNERS,
  LEAD_SOURCE_PROJECTS,
  type LeadSourceKey,
  type LeadSourceProject,
} from '../../data/leadSourceMock'
import { formatHubHkd } from '../../utils/format'
import { hktTodayIso } from '../../utils/hktDate'

type Preset = 'this_month' | 'last_month' | 'this_quarter' | 'this_year' | 'custom'
type Mode = 'all' | 'specified'

const PRESET_LABELS: Record<Preset, string> = {
  this_month: 'This Month',
  last_month: 'Last Month',
  this_quarter: 'This Quarter',
  this_year: 'This Year',
  custom: 'Custom',
}

function lastDay(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

function presetRange(preset: Exclude<Preset, 'custom'>, today = hktTodayIso()) {
  const year = Number(today.slice(0, 4))
  const month = Number(today.slice(5, 7))
  if (preset === 'this_month') {
    return { from: `${today.slice(0, 7)}-01`, to: `${today.slice(0, 7)}-${String(lastDay(year, month)).padStart(2, '0')}` }
  }
  if (preset === 'last_month') {
    const date = new Date(Date.UTC(year, month - 2, 1))
    const y = date.getUTCFullYear()
    const m = date.getUTCMonth() + 1
    const ym = `${y}-${String(m).padStart(2, '0')}`
    return { from: `${ym}-01`, to: `${ym}-${String(lastDay(y, m)).padStart(2, '0')}` }
  }
  if (preset === 'this_quarter') {
    const start = Math.floor((month - 1) / 3) * 3 + 1
    const end = start + 2
    return {
      from: `${year}-${String(start).padStart(2, '0')}-01`,
      to: `${year}-${String(end).padStart(2, '0')}-${String(lastDay(year, end)).padStart(2, '0')}`,
    }
  }
  return { from: `${year}-01-01`, to: `${year}-12-31` }
}

function percent(count: number, total: number) {
  return total ? `${Math.round((count / total) * 1000) / 10}%` : '0%'
}

function Kpi({ label, value, hint, tone }: { label: string; value: string; hint: string; tone: string }) {
  return (
    <div className={`rounded-lg border px-3 py-2.5 ${tone}`}>
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">{value}</p>
      <p className="mt-1 text-[11px] text-slate-500">{hint}</p>
    </div>
  )
}

function csvEscape(value: string) {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

export function LeadSourceReport() {
  const today = hktTodayIso()
  const yearRange = presetRange('this_year', today)
  const [preset, setPreset] = useState<Preset>('this_year')
  const [from, setFrom] = useState(yearRange.from)
  const [to, setTo] = useState(yearRange.to)
  const [sources, setSources] = useState<LeadSourceKey[]>([])
  const [sourceOpen, setSourceOpen] = useState(false)
  const [mode, setMode] = useState<Mode>('all')
  const [drill, setDrill] = useState<{ title: string; rows: LeadSourceProject[] } | null>(null)

  const range = preset === 'custom' ? { from, to } : presetRange(preset, today)
  const specifiedOnly = mode === 'specified'

  const cohort = useMemo(() => {
    return LEAD_SOURCE_PROJECTS.filter((row) => {
      if (row.leadDate < range.from || row.leadDate > range.to) return false
      if (sources.length && !sources.includes(row.source)) return false
      if (specifiedOnly && row.source === 'NOT_SPECIFIED') return false
      return true
    })
  }, [range.from, range.to, sources, specifiedOnly])

  const unspecified = cohort.filter((row) => row.source === 'NOT_SPECIFIED').length
  const specified = cohort.length - unspecified
  const expected = cohort.reduce((sum, row) => sum + row.expectedHkd, 0)
  const percentBase = specifiedOnly ? specified : cohort.length
  const sourceRows = LEAD_SOURCE_KEYS.filter((key) => !specifiedOnly || key !== 'NOT_SPECIFIED')
    .filter((key) => sources.length === 0 || sources.includes(key))
    .map((key) => {
      const rows = cohort.filter((row) => row.source === key)
      return {
        key,
        label: LEAD_SOURCE_LABELS[key],
        count: rows.length,
        expected: rows.reduce((sum, row) => sum + row.expectedHkd, 0),
        rows,
      }
    })
  const maxCount = Math.max(1, ...sourceRows.map((row) => row.count))

  const eventRows = LEAD_SOURCE_EVENTS.map((event) => {
    const rows = cohort.filter((row) => row.source === 'ZERO2_EVENT' && row.eventId === event.id)
    return { ...event, rows, count: rows.length, expected: rows.reduce((sum, row) => sum + row.expectedHkd, 0) }
  }).filter((event) => event.count > 0)

  const partnerRows = LEAD_SOURCE_PARTNERS.map((partner) => {
    const rows = cohort.filter((row) => row.source === 'EXTERNAL_PARTNER_REFERRAL' && row.partnerId === partner.id)
    return {
      ...partner,
      rows,
      count: rows.length,
      converted: rows.filter((row) => row.converted).length,
      expected: rows.reduce((sum, row) => sum + row.expectedHkd, 0),
    }
  }).filter((partner) => partner.count > 0)

  const sourceButton =
    sources.length === 0 ? 'All Lead Sources' : sources.length === 1 ? LEAD_SOURCE_LABELS[sources[0]] : `${sources.length} Lead Sources`

  function applyPreset(next: Preset) {
    setPreset(next)
    if (next !== 'custom') {
      const nextRange = presetRange(next, today)
      setFrom(nextRange.from)
      setTo(nextRange.to)
    }
  }

  function exportCsv() {
    const lines = [
      ['Lead Source', 'Project Count', 'Project Percentage', 'Expected Revenue'].join(','),
      ...sourceRows.map((row) =>
        [csvEscape(row.label), String(row.count), percent(row.count, percentBase), String(row.expected)].join(','),
      ),
      '',
      'ZERO2 Event Performance',
      ['Event', 'Project Count', 'Expected Revenue'].join(','),
      ...eventRows.map((row) => [csvEscape(row.label), String(row.count), String(row.expected)].join(',')),
      '',
      'External Partner Referral Performance',
      ['Partner Organisation', 'Project Count', 'Converted Projects', 'Expected Revenue'].join(','),
      ...partnerRows.map((row) => [csvEscape(row.name), String(row.count), String(row.converted), String(row.expected)].join(',')),
    ]
    const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `lead-source-${range.from}_${range.to}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <AppShell
      title="Lead Source Performance"
      description="銷售線索來源分析 — where Projects come from, by Lead Date cohort."
      actions={<span />}
    >
      <ReportBackBar />
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Lead Source Performance</h1>
          <p className="mt-1 text-sm text-slate-500">銷售線索來源分析 — where Projects come from, by Lead Date cohort.</p>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <div className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-slate-900">Report filters</p>
            <p className="text-xs text-slate-500">Cohort uses the Project Lead Date</p>
          </div>
          <p className="text-xs font-medium text-slate-500">
            {range.from} → {range.to}
          </p>
        </div>
        {sources.length || specifiedOnly ? (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {sources.map((key) => (
              <button
                key={key}
                type="button"
                className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700"
                onClick={() => setSources((current) => current.filter((item) => item !== key))}
              >
                {LEAD_SOURCE_LABELS[key]} ×
              </button>
            ))}
            {specifiedOnly ? <Badge>Specified Sources Only</Badge> : null}
          </div>
        ) : null}
        <div className="flex flex-wrap items-end gap-2">
          <label className="space-y-1">
            <span className="block text-xs font-medium text-slate-600">Timeframe</span>
            <TextSelect className="w-40" aria-label="Timeframe" value={preset} onChange={(event) => applyPreset(event.target.value as Preset)}>
              {(Object.keys(PRESET_LABELS) as Preset[]).map((key) => (
                <option key={key} value={key}>
                  {PRESET_LABELS[key]}
                </option>
              ))}
            </TextSelect>
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-medium text-slate-600">Lead date from</span>
            <TextInput
              type="date"
              aria-label="Lead date from"
              className="w-40"
              value={range.from}
              disabled={preset !== 'custom'}
              onChange={(event) => {
                setPreset('custom')
                setFrom(event.target.value)
              }}
            />
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-medium text-slate-600">Lead date to</span>
            <TextInput
              type="date"
              aria-label="Lead date to"
              className="w-40"
              value={range.to}
              disabled={preset !== 'custom'}
              onChange={(event) => {
                setPreset('custom')
                setTo(event.target.value)
              }}
            />
          </label>
          <div className="relative space-y-1">
            <span className="block text-xs font-medium text-slate-600">Lead Source</span>
            <Button variant="outline" className="w-56 justify-between" aria-label="Lead Source" onClick={() => setSourceOpen((open) => !open)}>
              {sourceButton}
            </Button>
            {sourceOpen ? (
              <div className="absolute z-10 mt-1 w-64 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                <button
                  type="button"
                  className="mb-1 w-full rounded px-2 py-1.5 text-left text-sm hover:bg-slate-50"
                  onClick={() => setSources([])}
                >
                  All Lead Sources
                </button>
                {LEAD_SOURCE_KEYS.map((key) => (
                  <label key={key} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={sources.includes(key)}
                      onChange={() =>
                        setSources((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]))
                      }
                    />
                    {LEAD_SOURCE_LABELS[key]}
                  </label>
                ))}
              </div>
            ) : null}
          </div>
          <label className="space-y-1">
            <span className="block text-xs font-medium text-slate-600">Projects</span>
            <TextSelect className="w-52" aria-label="Projects" value={mode} onChange={(event) => setMode(event.target.value as Mode)}>
              <option value="all">All Projects</option>
              <option value="specified">Specified Sources Only</option>
            </TextSelect>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Projects / Leads" value={String(cohort.length)} hint="Non-archived Projects with a Lead Date in the selected period" tone="border-blue-100 bg-blue-50/60" />
        <Kpi label="Lead Source specified" value={`${specified} / ${cohort.length}`} hint={`${percent(specified, cohort.length)} of the cohort`} tone="border-emerald-100 bg-emerald-50/70" />
        <Kpi label="Not Yet Specified" value={String(unspecified)} hint="Projects requiring manual backfill" tone="border-amber-100 bg-amber-50/70" />
        <Kpi label="Expected Revenue" value={formatHubHkd(expected)} hint="Cohort total, existing authoritative calculation" tone="border-sky-100 bg-sky-50/70" />
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Historical Projects remain Not Yet Specified until manually backfilled.{' '}
        <Link to="/pipeline" className="font-medium text-blue-700 hover:underline">
          Review Not Yet Specified Projects in Pipeline
        </Link>
      </p>

      <Card className="mt-4">
        <CardHeader
          title="Projects by Lead Source"
          description={specifiedOnly ? 'Percentages exclude Not Yet Specified (Specified Sources Only)' : 'Percentages use all Projects in the selected cohort'}
        />
        <CardBody className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="min-w-[320px] px-4 py-2 font-medium">Lead Source</th>
                <th className="px-4 py-2 text-right font-medium">Projects</th>
                <th className="px-4 py-2 text-right font-medium">% of Projects</th>
                <th className="px-4 py-2 text-right font-medium">Expected Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sourceRows.map((row) => (
                <tr key={row.key}>
                  <td className="px-4 py-2">
                    <button
                      type="button"
                      disabled={row.count === 0}
                      onClick={() => {
                        setSourceOpen(false)
                        setDrill({ title: row.label, rows: row.rows })
                      }}
                      className={row.key === 'NOT_SPECIFIED' ? 'text-left text-slate-500 disabled:cursor-default' : 'text-left font-medium text-slate-900 hover:underline disabled:cursor-default disabled:no-underline'}
                    >
                      {row.label}
                    </button>
                    <span aria-hidden className="mt-1.5 block h-1.5 rounded bg-blue-600/70" style={{ width: `${Math.round((row.count / maxCount) * 100)}%` }} />
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">{row.count}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{percent(row.count, percentBase)}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{formatHubHkd(row.expected)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader title="ZERO2 Event Performance" description="Projects structurally linked to a ZERO2 Event in this cohort" />
        <CardBody className={eventRows.length ? 'overflow-x-auto p-0' : undefined}>
          {eventRows.length ? (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="min-w-[280px] px-4 py-2 font-medium">Event</th>
                  <th className="px-4 py-2 font-medium">Event Date</th>
                  <th className="px-4 py-2 text-right font-medium">Projects</th>
                  <th className="px-4 py-2 text-right font-medium">Expected Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {eventRows.map((event) => (
                  <tr key={event.id}>
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        className="text-left font-medium text-slate-900 hover:underline"
                        onClick={() => {
                          setSourceOpen(false)
                          setDrill({ title: event.label, rows: event.rows })
                        }}
                      >
                        {event.label}
                      </button>
                      {event.active ? null : <Badge className="ml-2">Archived</Badge>}
                    </td>
                    <td className="px-4 py-2 tabular-nums">{event.date}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{event.count}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{formatHubHkd(event.expected)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div>
              <p className="font-medium text-slate-800">No Event-attributed Projects</p>
              <p className="text-sm text-slate-500">No Project in this cohort is linked to a ZERO2 Event.</p>
            </div>
          )}
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader title="External Partner Referral Performance" description="Projects attributed through a structured Partner Lead linkage" />
        <CardBody className={partnerRows.length ? 'overflow-x-auto p-0' : undefined}>
          {partnerRows.length ? (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="min-w-[280px] px-4 py-2 font-medium">Partner Organisation</th>
                  <th className="px-4 py-2 text-right font-medium">Projects</th>
                  <th className="px-4 py-2 text-right font-medium">Converted Projects</th>
                  <th className="px-4 py-2 text-right font-medium">Expected Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {partnerRows.map((partner) => (
                  <tr key={partner.id}>
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        className="text-left font-medium text-slate-900 hover:underline"
                        onClick={() => {
                          setSourceOpen(false)
                          setDrill({ title: partner.name, rows: partner.rows })
                        }}
                      >
                        {partner.name}
                      </button>
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums">{partner.count}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{partner.converted}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{formatHubHkd(partner.expected)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div>
              <p className="font-medium text-slate-800">No Partner-attributed Projects</p>
              <p className="text-sm text-slate-500">No Project in this cohort carries an External Partner Referral attribution.</p>
            </div>
          )}
        </CardBody>
      </Card>

      {drill ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-labelledby="lead-source-drill-title">
          <div className="max-h-[80vh] w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 id="lead-source-drill-title" className="text-base font-semibold text-slate-900">
                  {drill.title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Projects with a Lead Date between {range.from} and {range.to} (first 300).
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setDrill(null)}>
                Close
              </Button>
            </div>
            <div className="max-h-[60vh] overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2 font-medium">Project</th>
                    <th className="px-4 py-2 font-medium">School</th>
                    <th className="px-4 py-2 font-medium">Lead Date</th>
                    <th className="px-4 py-2 font-medium">Stage</th>
                    <th className="px-4 py-2 font-medium">Detail</th>
                    <th className="px-4 py-2 text-right font-medium">Expected</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {drill.rows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                        No Projects.
                      </td>
                    </tr>
                  ) : (
                    drill.rows.map((row) => (
                      <tr key={row.id}>
                        <td className="px-4 py-2 font-medium text-slate-900">{row.title}</td>
                        <td className="px-4 py-2 text-sm">{row.school}</td>
                        <td className="px-4 py-2 tabular-nums text-sm">{row.leadDate}</td>
                        <td className="px-4 py-2 text-sm">{row.stage}</td>
                        <td className="px-4 py-2 text-sm text-slate-500">{row.detail}</td>
                        <td className="px-4 py-2 text-right tabular-nums">{formatHubHkd(row.expectedHkd)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  )
}

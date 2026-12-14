import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AppShell } from '../layout/AppShell'
import { Button } from '../ui/Button'
import { Card, CardBody, CardHeader } from '../ui/Card'
import { useData } from '../../context/DataContext'
import { PIPELINE_STAGES } from '../../types'
import { buildCashflowForecast, type CashflowMode } from '../../utils/cashflow'
import {
  applyForecastFilters,
  buildCashflowSummaryCards,
  buildUnscheduledQuotations,
  DEFAULT_FORECAST_FILTERS,
  type ForecastFilters,
} from '../../utils/cashflowSummary'
import { exportToCsv } from '../../utils/csv'
import { formatHkd } from '../../utils/format'
import { ClosingCashSparkline, ForecastChart } from './ForecastChart'
import { ForecastFiltersBar } from './ForecastFilters'

export function CashflowWorkspace({
  mode,
  title,
  description,
}: {
  mode: CashflowMode
  title: string
  description: string
}) {
  const {
    projects,
    invoices,
    quotations,
    clients,
    cashflowAssumptions,
  } = useData()

  const [filters, setFilters] = useState<ForecastFilters>(DEFAULT_FORECAST_FILTERS)
  const captureSummary = mode === 'general'

  const scrollToUnscheduled = () => {
    document.getElementById('unscheduled-live-quotations')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  const filtered = useMemo(() => {
    if (!captureSummary) {
      return { projects, invoices, quotations }
    }
    return applyForecastFilters({
      filters,
      projects,
      invoices,
      quotations,
    })
  }, [captureSummary, filters, projects, invoices, quotations])

  const forecastAssumptions = useMemo(
    () =>
      captureSummary
        ? { ...cashflowAssumptions, horizonMonths: filters.horizonMonths }
        : cashflowAssumptions,
    [captureSummary, cashflowAssumptions, filters.horizonMonths],
  )

  const rows = useMemo(
    () =>
      buildCashflowForecast({
        mode,
        assumptions: forecastAssumptions,
        projects: filtered.projects,
        invoices: filtered.invoices,
        quotations: filtered.quotations,
      }),
    [mode, forecastAssumptions, filtered],
  )

  const totals = useMemo(() => {
    const inflow = rows.reduce((s, r) => s + r.inflow, 0)
    const outflow = rows.reduce((s, r) => s + r.outflow, 0)
    const bookedAr = rows.reduce((s, r) => s + r.bookedAr, 0)
    const closing = rows[rows.length - 1]?.closingCash ?? cashflowAssumptions.startingCash
    return { inflow, outflow, bookedAr, closing, net: inflow - outflow }
  }, [rows, cashflowAssumptions.startingCash])

  const summary = useMemo(
    () =>
      buildCashflowSummaryCards({
        rows,
        invoices: filtered.invoices,
        quotations: filtered.quotations,
        projects: filtered.projects,
        clients,
        filters,
      }),
    [rows, filtered, clients, filters],
  )

  const unscheduledRows = useMemo(
    () =>
      buildUnscheduledQuotations({
        quotations: filtered.quotations,
        invoices,
        projects,
        clients,
      }),
    [filtered.quotations, invoices, projects, clients],
  )

  const schools = useMemo(
    () =>
      [...clients].sort((a, b) =>
        (a.chineseName || a.englishName).localeCompare(b.chineseName || b.englishName),
      ),
    [clients],
  )
  const pics = useMemo(
    () =>
      [...new Set(projects.filter((p) => !p.isDraft).map((p) => p.primaryPic))].sort(),
    [projects],
  )

  const exportCsv = () => {
    exportToCsv(
      mode === 'qef' ? 'qef-cashflow-forecast.csv' : 'cashflow-forecast.csv',
      [
        'Month',
        'Invoice collections',
        'Pipeline inflow',
        'Quotation deposits',
        'QEF disbursements',
        'Operating outflow',
        'Total inflow',
        'Total outflow',
        'Net',
        'Closing cash',
        'Booked AR (due month)',
        'Collection vs AR variance',
      ],
      rows.map((r) => [
        r.label,
        Math.round(r.invoiceCollections),
        Math.round(r.pipelineInflow),
        Math.round(r.quotationDeposits),
        Math.round(r.qefDisbursements),
        Math.round(r.operatingOutflow),
        Math.round(r.inflow),
        Math.round(r.outflow),
        Math.round(r.net),
        Math.round(r.closingCash),
        Math.round(r.bookedAr),
        Math.round(r.variance),
      ]),
    )
  }

  const exportMonthlySummary = () => {
    exportToCsv(
      `cashflow-monthly-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Month',
        'Expected Deposit',
        'Expected Other',
        'A/R Due',
        'Total Expected',
        'Actual Received',
        'Remaining Expected',
        'Schools',
        'Quotations',
        'Open Invoices',
      ],
      rows.map((row) => [
        row.label,
        Math.round(row.quotationDeposits),
        Math.round(row.pipelineInflow),
        Math.round(row.bookedAr),
        Math.round(row.inflow),
        Math.round(row.invoiceCollections),
        Math.round(Math.max(0, row.inflow - row.invoiceCollections)),
        new Set(filtered.projects.map((p) => p.clientId)).size,
        filtered.quotations.length,
        filtered.invoices.filter((inv) => inv.arOutstanding > 0).length,
      ]),
    )
  }

  const exportDetailedForecast = () => {
    const projectMap = Object.fromEntries(projects.map((p) => [p.id, p]))
    const clientMap = Object.fromEntries(clients.map((c) => [c.id, c]))
    const quoteRows = filtered.quotations.map((quote) => {
      const project = projectMap[quote.projectId]
      const client = project ? clientMap[project.clientId] : undefined
      return [
        'Planned',
        'Deposit',
        quote.dueDate,
        Math.round(Math.max(0, quote.depositRequired - quote.depositReceived)),
        client?.chineseName || client?.englishName || '',
        project?.name ?? '',
        project?.currentStage ?? '',
        quote.referenceNo,
        quote.status,
        '',
        '',
        project?.primaryPic ?? '',
        'Open quotation deposit',
      ]
    })
    const invoiceRows = filtered.invoices.map((inv) => {
      const project = projectMap[inv.projectId]
      const client = project ? clientMap[project.clientId] : undefined
      return [
        inv.status === 'Settled' ? 'Actual Received' : 'Invoiced A/R',
        inv.depositReceived >= inv.depositRequired ? 'Final Balance' : 'Deposit',
        inv.dueDate,
        Math.round(inv.status === 'Settled' ? inv.amount : inv.arOutstanding),
        client?.chineseName || client?.englishName || '',
        project?.name ?? '',
        project?.currentStage ?? '',
        '',
        '',
        inv.referenceNo,
        inv.status,
        project?.primaryPic ?? '',
        inv.notes ?? '',
      ]
    })
    exportToCsv(
      `cashflow-detailed-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Forecast Source',
        'Payment Type',
        'Date',
        'Amount (HK$)',
        'School',
        'Project',
        'Stage',
        'Quotation',
        'Quotation Status',
        'Invoice',
        'Invoice Status',
        'Primary PIC',
        'Note',
      ],
      [...quoteRows, ...invoiceRows],
    )
  }

  return (
    <AppShell
      title={title}
      description={description}
      actions={
        <Button size="sm" variant="outline" onClick={exportCsv}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      }
    >
      <div className="space-y-4">
        {captureSummary ? (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-7">
              {[
                { label: 'Expected this month', value: formatHkd(summary.expectedThisMonth) },
                {
                  label: 'Deposit expected this month',
                  value: formatHkd(summary.depositExpectedThisMonth),
                },
                {
                  label: 'Expected next 3 months',
                  value: formatHkd(summary.expectedNext3Months),
                },
                { label: 'A/R outstanding', value: formatHkd(summary.arOutstanding) },
                {
                  label: 'Overdue',
                  value: formatHkd(summary.overdue),
                  danger: true,
                },
                {
                  label: 'Received this month',
                  value: formatHkd(summary.receivedThisMonth),
                },
                {
                  label: 'Unscheduled live quotation amount',
                  value: formatHkd(summary.unscheduledLiveAmount),
                  onClick: scrollToUnscheduled,
                },
              ].map((kpi) => {
                const body = (
                  <CardBody className="p-4">
                    <p className="text-xs text-slate-500">{kpi.label}</p>
                    <p
                      className={`mt-1 text-lg font-semibold tabular-nums ${
                        kpi.danger ? 'text-rose-600' : 'text-slate-900'
                      }`}
                    >
                      {kpi.value}
                    </p>
                  </CardBody>
                )
                return (
                  <Card
                    key={kpi.label}
                    className={
                      kpi.onClick
                        ? 'cursor-pointer transition-colors hover:bg-slate-50'
                        : undefined
                    }
                  >
                    {kpi.onClick ? (
                      <button type="button" className="w-full text-left" onClick={kpi.onClick}>
                        {body}
                      </button>
                    ) : (
                      body
                    )}
                  </Card>
                )
              })}
            </div>

            <ForecastFiltersBar
              filters={filters}
              schools={schools}
              pics={pics}
              stages={PIPELINE_STAGES}
              onChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
              onReset={() => setFilters({ ...DEFAULT_FORECAST_FILTERS })}
              onMonthlyCsv={exportMonthlySummary}
              onDetailedCsv={exportDetailedForecast}
            />
          </>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {[
              { label: 'Horizon inflow', value: formatHkd(totals.inflow) },
              { label: 'Horizon outflow', value: formatHkd(totals.outflow) },
              { label: 'Net movement', value: formatHkd(totals.net) },
              { label: 'Booked AR in horizon', value: formatHkd(totals.bookedAr) },
              { label: 'Projected closing cash', value: formatHkd(totals.closing) },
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
        )}

        <div className="grid gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader
              title="Rolling monthly projection"
              description={
                mode === 'qef'
                  ? 'QEF / Partial-QEF projects · tranche-style disbursements'
                  : 'All live pipeline + invoice collections + quotation deposits'
              }
            />
            <CardBody>
              <ForecastChart rows={rows} mode={mode} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Closing cash trajectory" />
            <CardBody>
              <ClosingCashSparkline rows={rows} />
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardHeader
            title="Reconciliation table"
            description="Booked AR due in each month vs forecast collections (variance = collections − booked AR)"
          />
          <CardBody className="overflow-x-auto p-0">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Month</th>
                  <th className="px-4 py-3 font-medium">Invoice coll.</th>
                  {mode === 'qef' ? (
                    <th className="px-4 py-3 font-medium">QEF disburs.</th>
                  ) : (
                    <th className="px-4 py-3 font-medium">Pipeline</th>
                  )}
                  <th className="px-4 py-3 font-medium">Quote deposits</th>
                  <th className="px-4 py-3 font-medium">Inflow</th>
                  <th className="px-4 py-3 font-medium">Outflow</th>
                  <th className="px-4 py-3 font-medium">Net</th>
                  <th className="px-4 py-3 font-medium">Closing cash</th>
                  <th className="px-4 py-3 font-medium">Booked AR</th>
                  <th className="px-4 py-3 font-medium">Variance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr key={row.key} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-medium text-slate-800">{row.label}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {formatHkd(row.invoiceCollections)}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {formatHkd(
                        mode === 'qef' ? row.qefDisbursements : row.pipelineInflow,
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {formatHkd(row.quotationDeposits)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {formatHkd(row.inflow)}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{formatHkd(row.outflow)}</td>
                    <td
                      className={`px-4 py-3 font-medium ${
                        row.net >= 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {formatHkd(row.net)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {formatHkd(row.closingCash)}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{formatHkd(row.bookedAr)}</td>
                    <td
                      className={`px-4 py-3 ${
                        row.variance >= 0 ? 'text-slate-700' : 'text-amber-700'
                      }`}
                    >
                      {formatHkd(row.variance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardBody>
        </Card>

        {captureSummary ? (
          <div id="unscheduled-live-quotations">
            <Card>
              <CardHeader
                title="Live quotations without a complete payment schedule"
                description={
                  unscheduledRows.length === 0
                    ? 'Every live quotation is fully scheduled.'
                    : `${formatHkd(summary.unscheduledLiveAmount)} of live quotation value is not covered by an active payment schedule row, so it has no expected date and is not in the forecast above.`
                }
              />
              <CardBody className="overflow-x-auto p-0">
                {unscheduledRows.length === 0 ? (
                  <p className="px-5 py-4 text-sm text-slate-500">
                    Every live quotation is fully scheduled.
                  </p>
                ) : (
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Quotation</th>
                        <th className="px-4 py-3 font-medium">School</th>
                        <th className="px-4 py-3 font-medium">Project</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 text-right font-medium">Quotation Amount</th>
                        <th className="px-4 py-3 text-right font-medium">Scheduled</th>
                        <th className="px-4 py-3 text-right font-medium">Unscheduled</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {unscheduledRows.map((row) => (
                        <tr key={row.id}>
                          <td className="px-4 py-3 font-medium text-slate-800">
                            {row.referenceNo}
                          </td>
                          <td className="px-4 py-3 text-slate-700">{row.schoolName}</td>
                          <td className="px-4 py-3 text-slate-700">{row.projectName}</td>
                          <td className="px-4 py-3 text-slate-700">{row.status}</td>
                          <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                            {formatHkd(row.amount)}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                            {formatHkd(row.scheduled)}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900">
                            {formatHkd(row.unscheduled)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </CardBody>
            </Card>
          </div>
        ) : null}
      </div>
    </AppShell>
  )
}

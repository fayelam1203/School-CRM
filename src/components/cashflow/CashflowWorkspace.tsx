import { useMemo, useState } from 'react'
import { AppShell } from '../layout/AppShell'
import { Card, CardBody, CardHeader } from '../ui/Card'
import { useData } from '../../context/DataContext'
import { PIPELINE_STAGES } from '../../types'
import { buildCashflowForecast, type CashflowMode } from '../../utils/cashflow'
import { buildCaptureCashflowView } from '../../data/cashflowCaptureDemo'
import {
  DEFAULT_FORECAST_FILTERS,
  type ForecastFilters,
} from '../../utils/cashflowSummary'
import { exportToCsv } from '../../utils/csv'
import { formatHkd } from '../../utils/format'
import { CaptureCashflowChart } from './CaptureCashflowChart'
import { ForecastChart } from './ForecastChart'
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
  const { projects, invoices, quotations, clients, cashflowAssumptions } = useData()
  const [filters, setFilters] = useState<ForecastFilters>(DEFAULT_FORECAST_FILTERS)
  const captureSummary = mode === 'general'

  const capture = useMemo(
    () => (captureSummary ? buildCaptureCashflowView(filters) : null),
    [captureSummary, filters],
  )

  const rows = useMemo(
    () =>
      buildCashflowForecast({
        mode,
        assumptions: cashflowAssumptions,
        projects,
        invoices,
        quotations,
      }),
    [mode, cashflowAssumptions, projects, invoices, quotations],
  )

  const totals = useMemo(() => {
    const inflow = rows.reduce((s, r) => s + r.inflow, 0)
    const outflow = rows.reduce((s, r) => s + r.outflow, 0)
    const bookedAr = rows.reduce((s, r) => s + r.bookedAr, 0)
    const closing = rows[rows.length - 1]?.closingCash ?? cashflowAssumptions.startingCash
    return { inflow, outflow, bookedAr, closing, net: inflow - outflow }
  }, [rows, cashflowAssumptions.startingCash])

  const schools = useMemo(
    () =>
      [...clients].sort((a, b) =>
        (a.chineseName || a.englishName).localeCompare(b.chineseName || b.englishName),
      ),
    [clients],
  )
  const pics = useMemo(
    () => [...new Set(projects.filter((p) => !p.isDraft).map((p) => p.primaryPic))].sort(),
    [projects],
  )

  const exportMonthlySummary = () => {
    if (!capture) return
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
      capture.tableRows.map((row) => [
        row.label,
        Math.round(row.expectedDeposit),
        Math.round(row.expectedOther),
        Math.round(row.arDue),
        Math.round(row.totalExpected),
        Math.round(row.actualReceived),
        Math.round(row.remainingExpected),
        row.schools,
        row.quotations,
        row.openInvoices,
      ]),
    )
  }

  const exportDetailedForecast = () => {
    exportMonthlySummary()
  }

  return (
    <AppShell title={title} description={description}>
      <div className="space-y-4">
        {captureSummary && capture ? (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-7">
              {[
                { label: 'Expected this month', value: formatHkd(capture.expectedThisMonth) },
                {
                  label: 'Deposit expected this month',
                  value: formatHkd(capture.depositExpectedThisMonth),
                },
                {
                  label: 'Expected next 3 months',
                  value: formatHkd(capture.expectedNext3Months),
                },
                { label: 'A/R outstanding', value: formatHkd(capture.arOutstanding) },
                {
                  label: 'Overdue',
                  value: formatHkd(capture.overdue),
                  danger: true,
                },
                {
                  label: 'Received this month',
                  value: formatHkd(capture.receivedThisMonth),
                },
                {
                  label: 'Unscheduled live quotation amount',
                  value: formatHkd(capture.unscheduledLiveAmount),
                },
              ].map((kpi) => (
                <Card key={kpi.label}>
                  <CardBody className="p-4">
                    <p className="text-xs leading-4 text-slate-500">{kpi.label}</p>
                    <p
                      className={`mt-1 text-lg font-semibold tabular-nums ${
                        kpi.danger ? 'text-red-600' : 'text-slate-900'
                      }`}
                    >
                      {kpi.value}
                    </p>
                  </CardBody>
                </Card>
              ))}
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

            <Card>
              <CardHeader title="Rolling monthly cashflow" />
              <CardBody>
                <CaptureCashflowChart rows={capture.months} />
              </CardBody>
            </Card>

            <Card>
              <CardBody className="overflow-x-auto p-0">
                <table className="w-full min-w-[1100px] text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-medium">Month</th>
                      <th className="px-4 py-3 text-right font-medium">Expected Deposit</th>
                      <th className="px-4 py-3 text-right font-medium">Expected Other</th>
                      <th className="px-4 py-3 text-right font-medium">A/R Due</th>
                      <th className="px-4 py-3 text-right font-medium">Total Expected</th>
                      <th className="px-4 py-3 text-right font-medium">Actual Received</th>
                      <th className="px-4 py-3 text-right font-medium">Remaining Expected</th>
                      <th className="px-4 py-3 text-right font-medium">Schools</th>
                      <th className="px-4 py-3 text-right font-medium">Quotations</th>
                      <th className="px-4 py-3 text-right font-medium">Open Invoices</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {capture.tableRows.map((row) => (
                      <tr key={row.key} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {row.overdue ? (
                            <span className="inline-flex rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600 ring-1 ring-inset ring-red-200">
                              Overdue
                            </span>
                          ) : (
                            row.label
                          )}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                          {formatHkd(row.expectedDeposit)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                          {formatHkd(row.expectedOther)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                          {formatHkd(row.arDue)}
                        </td>
                        <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-800">
                          {formatHkd(row.totalExpected)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                          {formatHkd(row.actualReceived)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                          {formatHkd(row.remainingExpected)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                          {row.schools}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                          {row.quotations}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                          {row.openInvoices}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardBody>
            </Card>
          </>
        ) : (
          <>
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
            <Card>
              <CardHeader title="Rolling monthly cashflow" />
              <CardBody>
                <ForecastChart rows={rows} mode={mode} />
              </CardBody>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  )
}

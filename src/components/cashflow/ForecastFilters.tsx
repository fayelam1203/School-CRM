import { Download, RotateCcw } from 'lucide-react'
import { Button } from '../ui/Button'
import { Card, CardBody } from '../ui/Card'
import type { Client, PipelineStage } from '../../types'
import {
  FORECAST_HORIZONS,
  FORECAST_PAYMENT_TYPES,
  FORECAST_QUOTE_STATUSES,
  FORECAST_SOURCES,
  type ForecastFilters,
} from '../../utils/cashflowSummary'

const selectClass =
  'h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'

export function ForecastFiltersBar({
  filters,
  schools,
  pics,
  stages,
  onChange,
  onReset,
  onMonthlyCsv,
  onDetailedCsv,
}: {
  filters: ForecastFilters
  schools: Client[]
  pics: string[]
  stages: readonly PipelineStage[]
  onChange: (patch: Partial<ForecastFilters>) => void
  onReset: () => void
  onMonthlyCsv: () => void
  onDetailedCsv: () => void
}) {
  return (
    <Card>
      <CardBody className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Forecast filters</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Narrow the forecast by school, owner, stage, payment, and horizon
            </p>
          </div>
          <span className="rounded-md bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600 ring-1 ring-inset ring-slate-200">
            {filters.horizonMonths} month window
          </span>
        </div>

        <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(180px,1fr))]">
          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-500">School</span>
            <select
              className={selectClass}
              value={filters.schoolId || 'all'}
              onChange={(e) =>
                onChange({ schoolId: e.target.value === 'all' ? '' : e.target.value })
              }
            >
              <option value="all">All schools</option>
              {schools.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.chineseName || school.englishName}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-500">Primary PIC</span>
            <select
              className={selectClass}
              value={filters.pic || 'all'}
              onChange={(e) =>
                onChange({ pic: e.target.value === 'all' ? '' : e.target.value })
              }
            >
              <option value="all">All PICs</option>
              {pics.map((pic) => (
                <option key={pic} value={pic}>
                  {pic}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-500">Stage</span>
            <select
              className={selectClass}
              value={filters.stage || 'all'}
              onChange={(e) =>
                onChange({ stage: e.target.value === 'all' ? '' : e.target.value })
              }
            >
              <option value="all">All stages</option>
              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-500">Quotation status</span>
            <select
              className={selectClass}
              value={filters.quotationStatus || 'all'}
              onChange={(e) =>
                onChange({
                  quotationStatus: e.target.value === 'all' ? '' : e.target.value,
                })
              }
            >
              <option value="all">All statuses</option>
              {FORECAST_QUOTE_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-500">Payment type</span>
            <select
              className={selectClass}
              value={filters.paymentType || 'all'}
              onChange={(e) =>
                onChange({
                  paymentType: e.target.value === 'all' ? '' : e.target.value,
                })
              }
            >
              <option value="all">All types</option>
              {FORECAST_PAYMENT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-500">Source</span>
            <select
              className={selectClass}
              value={filters.source || 'all'}
              onChange={(e) =>
                onChange({ source: e.target.value === 'all' ? '' : e.target.value })
              }
            >
              <option value="all">All sources</option>
              {FORECAST_SOURCES.map((source) => (
                <option key={source.value} value={source.value}>
                  {source.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-500">Horizon</span>
            <select
              className={selectClass}
              value={String(filters.horizonMonths)}
              onChange={(e) => onChange({ horizonMonths: Number(e.target.value) })}
            >
              {FORECAST_HORIZONS.map((months) => (
                <option key={months} value={months}>
                  Next {months} months
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap items-end gap-3">
            <label className="flex h-9 items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={filters.overdueOnly}
                onChange={(e) => onChange({ overdueOnly: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Overdue only
            </label>
            <Button size="sm" variant="ghost" onClick={onReset}>
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <Button size="sm" variant="outline" onClick={onMonthlyCsv}>
              <Download className="h-4 w-4" />
              Monthly summary CSV
            </Button>
            <Button size="sm" variant="outline" onClick={onDetailedCsv}>
              <Download className="h-4 w-4" />
              Detailed forecast CSV
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

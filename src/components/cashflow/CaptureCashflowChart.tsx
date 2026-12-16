import type { CaptureMonthRow } from '../../data/cashflowCaptureDemo'
import { formatHkd } from '../../utils/format'

const SERIES = [
  { key: 'expectedDeposit', label: 'Expected Deposit', color: '#0f766e' },
  { key: 'expectedOther', label: 'Expected Other', color: '#2563eb' },
  { key: 'arDue', label: 'Invoiced A/R', color: '#d97706' },
  { key: 'actualReceived', label: 'Actual Received', color: '#7c3aed' },
] as const

export function CaptureCashflowChart({ rows }: { rows: CaptureMonthRow[] }) {
  const maxVal = Math.max(
    1,
    ...rows.flatMap((row) => [
      row.expectedDeposit,
      row.expectedOther,
      row.arDue,
      row.actualReceived,
    ]),
  )
  const height = 260
  const left = 56
  const bottom = 36
  const top = 12
  const groupWidth = 52
  const gap = 18
  const width = Math.max(720, left + rows.length * (groupWidth + gap) + 12)
  const plotHeight = height - top - bottom
  const baseline = height - bottom
  const ticks = [0, 0.25, 0.5, 0.75, 1]

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="min-w-full"
        role="img"
        aria-label="Rolling monthly cashflow"
      >
        {ticks.map((tick) => {
          const y = baseline - tick * plotHeight
          return (
            <g key={tick}>
              <line x1={left} x2={width - 8} y1={y} y2={y} stroke="#e2e8f0" strokeWidth={1} />
              <text
                x={left - 8}
                y={y + 3}
                textAnchor="end"
                className="fill-slate-400"
                style={{ fontSize: 10 }}
              >
                {maxVal <= 1 ? `${Math.round(tick * 100)}%` : formatHkd(maxVal * tick)}
              </text>
            </g>
          )
        })}
        {rows.map((row, index) => {
          const x = left + 8 + index * (groupWidth + gap)
          return (
            <g key={row.key}>
              {SERIES.map((series, seriesIndex) => {
                const value = row[series.key]
                const barHeight = maxVal <= 1 ? 0 : (value / maxVal) * plotHeight
                const barWidth = 10
                const barX = x + seriesIndex * (barWidth + 2)
                return (
                  <rect
                    key={series.key}
                    x={barX}
                    y={baseline - barHeight}
                    width={barWidth}
                    height={barHeight}
                    rx={2}
                    fill={series.color}
                  >
                    <title>
                      {row.label} {series.label} {formatHkd(value)}
                    </title>
                  </rect>
                )
              })}
              <text
                x={x + groupWidth / 2 - 4}
                y={height - 12}
                textAnchor="middle"
                className="fill-slate-500"
                style={{ fontSize: 10 }}
              >
                {row.label}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
        {SERIES.map((series) => (
          <span key={series.key} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: series.color }}
            />
            {series.label}
          </span>
        ))}
      </div>
    </div>
  )
}

import { formatHkd } from '../../utils/format'
import type { CashflowMonthRow } from '../../utils/cashflow'

export function ForecastChart({
  rows,
  mode,
}: {
  rows: CashflowMonthRow[]
  mode: 'general' | 'qef'
}) {
  const maxVal = Math.max(
    1,
    ...rows.flatMap((r) => [r.inflow, r.outflow, Math.abs(r.net)]),
  )
  const height = 220
  const barWidth = 18
  const gap = 28
  const groupWidth = barWidth * 2 + 8
  const width = Math.max(480, rows.length * (groupWidth + gap))
  const baseline = height - 28

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="min-w-full"
        role="img"
        aria-label={`${mode} cashflow chart`}
      >
        <line
          x1={0}
          x2={width}
          y1={baseline}
          y2={baseline}
          stroke="#e2e8f0"
          strokeWidth={1}
        />
        {rows.map((row, i) => {
          const x = 24 + i * (groupWidth + gap)
          const inflowH = (row.inflow / maxVal) * (baseline - 20)
          const outflowH = (row.outflow / maxVal) * (baseline - 20)
          return (
            <g key={row.key}>
              <rect
                x={x}
                y={baseline - inflowH}
                width={barWidth}
                height={inflowH}
                rx={3}
                fill="#2563eb"
                opacity={0.9}
              >
                <title>
                  {row.label} inflow {formatHkd(row.inflow)}
                </title>
              </rect>
              <rect
                x={x + barWidth + 6}
                y={baseline - outflowH}
                width={barWidth}
                height={outflowH}
                rx={3}
                fill="#94a3b8"
                opacity={0.9}
              >
                <title>
                  {row.label} outflow {formatHkd(row.outflow)}
                </title>
              </rect>
              <text
                x={x + groupWidth / 2}
                y={height - 8}
                textAnchor="middle"
                className="fill-slate-500"
                style={{ fontSize: 10 }}
              >
                {row.label.replace(/ /g, '\u00a0')}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" /> Inflow
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-400" /> Outflow
        </span>
      </div>
    </div>
  )
}

export function ClosingCashSparkline({ rows }: { rows: CashflowMonthRow[] }) {
  if (rows.length === 0) return null
  const values = rows.map((r) => r.closingCash)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = Math.max(1, max - min)
  const w = 320
  const h = 56
  const points = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * (w - 8) + 4
      const y = h - 8 - ((v - min) / span) * (h - 16)
      return `${x},${y}`
    })
    .join(' ')

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-md" role="img" aria-label="Closing cash">
        <polyline
          fill="none"
          stroke="#2563eb"
          strokeWidth={2}
          points={points}
        />
        {values.map((v, i) => {
          const x = (i / Math.max(1, values.length - 1)) * (w - 8) + 4
          const y = h - 8 - ((v - min) / span) * (h - 16)
          return <circle key={rows[i].key} cx={x} cy={y} r={2.5} fill="#1d4ed8" />
        })}
      </svg>
      <p className="text-xs text-slate-500">
        Closing cash range {formatHkd(min)} → {formatHkd(max)}
      </p>
    </div>
  )
}

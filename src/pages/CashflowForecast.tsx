import { CashflowWorkspace } from '../components/cashflow/CashflowWorkspace'

export function CashflowForecast() {
  return (
    <CashflowWorkspace
      mode="general"
      title="Cashflow Forecast"
      description="Expected deposits, scheduled payments and invoiced A/R by month. Figures never double-count: a planned amount moves to A/R once invoiced, and to Actual Received once paid."
    />
  )
}

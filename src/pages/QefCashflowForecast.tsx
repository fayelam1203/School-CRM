import { CashflowWorkspace } from '../components/cashflow/CashflowWorkspace'

export function QefCashflowForecast() {
  return (
    <CashflowWorkspace
      mode="qef"
      title="QEF Cashflow Forecast"
      description="QEF / Partial-QEF funding projections with disbursement lag, charts, and reconciliation"
    />
  )
}

import { CashflowWorkspace } from '../components/cashflow/CashflowWorkspace'

export function CashflowForecast() {
  return (
    <CashflowWorkspace
      mode="general"
      title="Cashflow Forecast"
      description="Rolling monthly projections, assumption parameters, charts, and reconciliation"
    />
  )
}

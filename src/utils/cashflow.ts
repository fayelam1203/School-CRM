import type {
  CashflowAssumptions,
  Invoice,
  Project,
  Quotation,
} from '../types'
import { resolveInvoiceStatus } from '../types'

export type CashflowMode = 'general' | 'qef'

export interface MonthBucket {
  key: string
  label: string
  year: number
  month: number // 0-11
}

export interface CashflowMonthRow {
  key: string
  label: string
  invoiceCollections: number
  pipelineInflow: number
  quotationDeposits: number
  qefDisbursements: number
  operatingOutflow: number
  inflow: number
  outflow: number
  net: number
  closingCash: number
  bookedAr: number
  variance: number
}

function padMonth(n: number): string {
  return String(n + 1).padStart(2, '0')
}

export function buildMonthBuckets(start: Date, horizonMonths: number): MonthBucket[] {
  const buckets: MonthBucket[] = []
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1)
  for (let i = 0; i < horizonMonths; i += 1) {
    const year = cursor.getFullYear()
    const month = cursor.getMonth()
    buckets.push({
      key: `${year}-${padMonth(month)}`,
      label: cursor.toLocaleDateString('en-HK', { month: 'short', year: 'numeric' }),
      year,
      month,
    })
    cursor.setMonth(cursor.getMonth() + 1)
  }
  return buckets
}

function monthKeyFromDate(iso: string, lagDays = 0): string | null {
  const base = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(base.getTime())) return null
  base.setDate(base.getDate() + lagDays)
  return `${base.getFullYear()}-${padMonth(base.getMonth())}`
}

function isQefProject(project: Project): boolean {
  return project.qefType === 'QEF' || project.qefType === 'Partial QEF'
}

function stageWeight(stage: Project['currentStage']): number {
  switch (stage) {
    case 'Commercially Confirmed / Won':
    case 'Onboarding / Live':
    case 'ZERO2 Tender Appointed':
      return 1
    case 'ZERO2 Submitted Tender':
      return 0.85
    case 'QEF Approved, Awaiting Tender':
      return 0.7
    case 'Applied QEF':
      return 0.55
    case 'Proposal Preparation':
    case 'Verbally Confirmed':
      return 0.4
    case 'Interested':
      return 0.25
    case 'Engaged':
      return 0.15
    case 'On Hold':
      return 0.05
    case 'Lost':
      return 0
    default:
      return 0.2
  }
}

export function buildCashflowForecast(input: {
  mode: CashflowMode
  assumptions: CashflowAssumptions
  projects: Project[]
  invoices: Invoice[]
  quotations: Quotation[]
  asOf?: Date
}): CashflowMonthRow[] {
  const asOf = input.asOf ?? new Date()
  const buckets = buildMonthBuckets(asOf, input.assumptions.horizonMonths)
  const rows = buckets.map((b) => ({
    key: b.key,
    label: b.label,
    invoiceCollections: 0,
    pipelineInflow: 0,
    quotationDeposits: 0,
    qefDisbursements: 0,
    operatingOutflow: input.assumptions.monthlyOperatingCost,
    inflow: 0,
    outflow: 0,
    net: 0,
    closingCash: 0,
    bookedAr: 0,
    variance: 0,
  }))
  const index = Object.fromEntries(rows.map((r, i) => [r.key, i]))

  const relevantProjects = input.projects.filter((p) => {
    if (p.isDraft) return false
    if (p.currentStage === 'Lost') return false
    if (input.mode === 'qef') return isQefProject(p)
    return true
  })

  // Invoice collections: AR collected after due + lag (settled count as already collected in their settle month ≈ due)
  for (const inv of input.invoices) {
    const project = input.projects.find((p) => p.id === inv.projectId)
    if (input.mode === 'qef' && project && !isQefProject(project)) continue
    if (input.mode === 'qef' && !project) continue

    const display = resolveInvoiceStatus(inv, asOf)
    if (display === 'Cancelled') continue

    if (display === 'Settled') {
      const key = monthKeyFromDate(inv.dueDate, 0)
      if (key && index[key] != null) {
        rows[index[key]].invoiceCollections += inv.amount
      }
      continue
    }

    const collectKey = monthKeyFromDate(
      inv.dueDate,
      input.assumptions.collectionLagDays,
    )
    if (collectKey && index[collectKey] != null) {
      rows[index[collectKey]].invoiceCollections += inv.arOutstanding
    }

    const dueKey = monthKeyFromDate(inv.dueDate, 0)
    if (dueKey && index[dueKey] != null) {
      rows[index[dueKey]].bookedAr += inv.arOutstanding
    }
  }

  // Pipeline expected inflow spread into horizon months by stage weight
  for (const project of relevantProjects) {
    const weight =
      stageWeight(project.currentStage) * input.assumptions.pipelineConversionRate
    if (weight <= 0) continue

    if (input.mode === 'qef') {
      const amount = project.qefAmount * weight
      const lead = new Date(`${project.leadDate}T00:00:00`)
      const target = Number.isNaN(lead.getTime())
        ? new Date(asOf)
        : new Date(lead)
      target.setMonth(
        target.getMonth() + input.assumptions.qefDisbursementLagMonths,
      )
      const key = `${target.getFullYear()}-${padMonth(target.getMonth())}`
      if (index[key] != null) {
        rows[index[key]].qefDisbursements += amount
      } else if (rows.length > 0) {
        // Outside horizon: park near-term remainder in first bucket, else last
        if (target.getTime() < asOf.getTime()) {
          rows[0].qefDisbursements += amount * 0.35
        } else {
          rows[rows.length - 1].qefDisbursements += amount
        }
      }
    } else {
      const amount = project.expectedRevenueHkd * weight
      // Spread non-won deals across remaining horizon; won deals front-load deposit + balance
      const deposit = amount * input.assumptions.depositRate
      const balance = amount - deposit
      const firstKey = rows[0]?.key
      const midIdx = Math.min(rows.length - 1, Math.floor(rows.length / 2))
      if (firstKey && index[firstKey] != null) {
        if (
          project.currentStage.includes('Won') ||
          project.currentStage.includes('Live') ||
          project.currentStage.includes('Appointed')
        ) {
          rows[index[firstKey]].pipelineInflow += deposit
          if (rows[2]) rows[2].pipelineInflow += balance * 0.6
          if (rows[4]) rows[4].pipelineInflow += balance * 0.4
          else rows[rows.length - 1].pipelineInflow += balance * 0.4
        } else {
          rows[0].pipelineInflow += deposit * 0.5
          rows[midIdx].pipelineInflow += deposit * 0.5 + balance * 0.5
          rows[rows.length - 1].pipelineInflow += balance * 0.5
        }
      }
    }
  }

  // Accepted quotation deposits not yet reflected as invoices
  for (const quote of input.quotations) {
    if (quote.status !== 'Accepted' && quote.status !== 'Sent') continue
    const project = input.projects.find((p) => p.id === quote.projectId)
    if (input.mode === 'qef' && (!project || !isQefProject(project))) continue
    const openDeposit = Math.max(0, quote.depositRequired - quote.depositReceived)
    if (openDeposit <= 0) continue
    const key = monthKeyFromDate(quote.dueDate, 0) ?? rows[0]?.key
    if (key && index[key] != null) {
      rows[index[key]].quotationDeposits += openDeposit
    }
  }

  let cash = input.assumptions.startingCash
  for (const row of rows) {
    if (input.mode === 'qef') {
      row.inflow = row.qefDisbursements + row.invoiceCollections + row.quotationDeposits
      // QEF mode: lighter opex allocation (support cost for QEF delivery)
      row.operatingOutflow = Math.round(input.assumptions.monthlyOperatingCost * 0.45)
    } else {
      row.inflow =
        row.invoiceCollections + row.pipelineInflow + row.quotationDeposits
    }
    row.outflow = row.operatingOutflow
    row.net = row.inflow - row.outflow
    cash += row.net
    row.closingCash = cash
    // Variance: booked AR due this month vs forecast invoice collections for the month
    row.variance = row.invoiceCollections - row.bookedAr
  }

  return rows
}

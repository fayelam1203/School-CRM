import type {
  Client,
  Invoice,
  Project,
  Quotation,
  QuotationStatus,
} from '../types'
import {
  LIVE_QUOTATION_STATUSES,
  resolveInvoiceStatus,
} from '../types'
import type { CashflowMonthRow } from './cashflow'

export const FORECAST_HORIZONS = [3, 6, 12, 18, 24] as const

export const FORECAST_QUOTE_STATUSES = [
  { value: 'live', label: 'Live' },
  { value: 'draft', label: 'Draft' },
  { value: 'superseded', label: 'Superseded' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'expired', label: 'Expired' },
] as const

export const FORECAST_PAYMENT_TYPES = [
  { value: 'deposit', label: 'Deposit' },
  { value: 'instalment', label: 'Instalment' },
  { value: 'progress', label: 'Progress Payment' },
  { value: 'final_balance', label: 'Final Balance' },
  { value: 'other', label: 'Other' },
] as const

export const FORECAST_SOURCES = [
  { value: 'planned', label: 'Planned' },
  { value: 'ar', label: 'Invoiced A/R' },
  { value: 'received', label: 'Actual Received' },
] as const

export type ForecastQuoteStatus = (typeof FORECAST_QUOTE_STATUSES)[number]['value']
export type ForecastPaymentType = (typeof FORECAST_PAYMENT_TYPES)[number]['value']
export type ForecastSource = (typeof FORECAST_SOURCES)[number]['value']

export interface ForecastFilters {
  schoolId: string
  pic: string
  stage: string
  quotationStatus: string
  paymentType: string
  source: string
  horizonMonths: number
  overdueOnly: boolean
}

export const DEFAULT_FORECAST_FILTERS: ForecastFilters = {
  schoolId: '',
  pic: '',
  stage: '',
  quotationStatus: 'live',
  paymentType: '',
  source: '',
  horizonMonths: 12,
  overdueOnly: false,
}

export interface CashflowSummaryCards {
  expectedThisMonth: number
  depositExpectedThisMonth: number
  expectedNext3Months: number
  arOutstanding: number
  overdue: number
  receivedThisMonth: number
  unscheduledLiveAmount: number
}

export interface UnscheduledQuotationRow {
  id: string
  referenceNo: string
  projectName: string
  schoolName: string
  status: QuotationStatus
  amount: number
  scheduled: number
  unscheduled: number
}

function sameMonth(iso: string, asOf: Date): boolean {
  const date = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return false
  return date.getFullYear() === asOf.getFullYear() && date.getMonth() === asOf.getMonth()
}

function isPastDue(iso: string, asOf: Date): boolean {
  const date = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return false
  const start = new Date(asOf)
  start.setHours(0, 0, 0, 0)
  return date < start
}

function quoteMatchesStatus(
  quote: Quotation,
  status: string,
  asOf: Date,
): boolean {
  if (!status) return true
  switch (status) {
    case 'live':
      return LIVE_QUOTATION_STATUSES.includes(quote.status)
    case 'draft':
      return quote.status === 'Draft'
    case 'superseded':
      return quote.status === 'Superseded'
    case 'cancelled':
      return quote.status === 'Rejected'
    case 'expired':
      return (
        isPastDue(quote.dueDate, asOf) &&
        quote.status !== 'Accepted' &&
        quote.status !== 'Rejected' &&
        quote.status !== 'Superseded'
      )
    default:
      return quote.status === status
  }
}

function projectMatches(
  project: Project | undefined,
  filters: ForecastFilters,
): boolean {
  if (!project || project.isDraft) return false
  if (filters.schoolId && project.clientId !== filters.schoolId) return false
  if (filters.pic && project.primaryPic !== filters.pic) return false
  if (filters.stage && project.currentStage !== filters.stage) return false
  return true
}

export function applyForecastFilters(input: {
  filters: ForecastFilters
  projects: Project[]
  invoices: Invoice[]
  quotations: Quotation[]
  asOf?: Date
}): {
  projects: Project[]
  invoices: Invoice[]
  quotations: Quotation[]
} {
  const asOf = input.asOf ?? new Date()
  const { filters } = input

  let quotations = input.quotations.filter((quote) => {
    const project = input.projects.find((p) => p.id === quote.projectId)
    if (!projectMatches(project, filters)) return false
    if (!quoteMatchesStatus(quote, filters.quotationStatus, asOf)) return false
    if (filters.overdueOnly) {
      return quote.arOutstanding > 0 && isPastDue(quote.dueDate, asOf)
    }
    return true
  })

  const quotedProjectIds = new Set(quotations.map((q) => q.projectId))

  let projects = input.projects.filter((project) => {
    if (!projectMatches(project, filters)) return false
    if (filters.quotationStatus && !quotedProjectIds.has(project.id)) {
      const hasAnyQuote = input.quotations.some((q) => q.projectId === project.id)
      if (hasAnyQuote) return false
    }
    if (filters.overdueOnly) {
      const overdueInvoice = input.invoices.some((inv) => {
        if (inv.projectId !== project.id) return false
        return resolveInvoiceStatus(inv, asOf) === 'Overdue' && inv.arOutstanding > 0
      })
      const overdueQuote = quotations.some((q) => q.projectId === project.id)
      return overdueInvoice || overdueQuote
    }
    return true
  })

  const projectIds = new Set(projects.map((p) => p.id))

  let invoices = input.invoices.filter((inv) => {
    if (!projectIds.has(inv.projectId)) return false
    const display = resolveInvoiceStatus(inv, asOf)
    if (display === 'Cancelled') return false
    if (filters.overdueOnly && display !== 'Overdue') return false
    if (filters.source === 'received' && display !== 'Settled') return false
    if (filters.source === 'ar' && (display === 'Settled' || inv.arOutstanding <= 0)) {
      return false
    }
    if (filters.source === 'planned') return false
    if (filters.paymentType === 'deposit' && inv.depositReceived >= inv.depositRequired) {
      return false
    }
    if (
      filters.paymentType === 'final_balance' &&
      inv.depositReceived < inv.depositRequired
    ) {
      return false
    }
    if (
      filters.paymentType &&
      filters.paymentType !== 'deposit' &&
      filters.paymentType !== 'final_balance' &&
      filters.paymentType !== 'progress'
    ) {
      return false
    }
    return true
  })

  if (filters.source === 'ar' || filters.source === 'received') {
    quotations = quotations.filter((quote) =>
      invoices.some((inv) => inv.projectId === quote.projectId),
    )
  }

  if (filters.paymentType === 'deposit') {
    quotations = quotations.filter(
      (quote) => quote.depositRequired - quote.depositReceived > 0,
    )
  } else if (filters.paymentType === 'final_balance') {
    quotations = quotations.filter((quote) => quote.balanceOutstanding > 0)
  } else if (filters.paymentType === 'other' || filters.paymentType === 'instalment') {
    quotations = quotations.filter((quote) => quote.arOutstanding > 0)
    invoices = []
  } else if (filters.paymentType === 'progress') {
    quotations = quotations.filter((quote) => quote.balanceOutstanding > 0)
  }

  if (filters.source === 'planned') {
    invoices = []
  }

  projects = projects.filter((project) => projectIds.has(project.id))

  return { projects, invoices, quotations }
}

function invoicedAmountForProject(invoices: Invoice[], projectId: string): number {
  return invoices
    .filter((inv) => inv.projectId === projectId && inv.status !== 'Cancelled')
    .reduce((sum, inv) => sum + inv.amount, 0)
}

export function buildUnscheduledQuotations(input: {
  quotations: Quotation[]
  invoices: Invoice[]
  projects: Project[]
  clients: Client[]
}): UnscheduledQuotationRow[] {
  const projectMap = Object.fromEntries(input.projects.map((p) => [p.id, p]))
  const clientMap = Object.fromEntries(input.clients.map((c) => [c.id, c]))

  return input.quotations
    .filter((quote) => LIVE_QUOTATION_STATUSES.includes(quote.status))
    .map((quote) => {
      const project = projectMap[quote.projectId]
      const client = project ? clientMap[project.clientId] : undefined
      const scheduled = Math.min(
        quote.amount,
        invoicedAmountForProject(input.invoices, quote.projectId),
      )
      const unscheduled = Math.max(0, quote.amount - scheduled)
      return {
        id: quote.id,
        referenceNo: quote.referenceNo,
        projectName: project?.name ?? '—',
        schoolName: client?.chineseName || client?.englishName || '—',
        status: quote.status,
        amount: quote.amount,
        scheduled,
        unscheduled,
      }
    })
    .filter((row) => row.unscheduled > 0)
}

export function buildCashflowSummaryCards(input: {
  rows: CashflowMonthRow[]
  invoices: Invoice[]
  quotations: Quotation[]
  projects: Project[]
  clients: Client[]
  filters: ForecastFilters
  asOf?: Date
}): CashflowSummaryCards {
  const asOf = input.asOf ?? new Date()
  const current = input.rows[0]
  const next3 = input.rows.slice(0, 3)

  const openInvoices = input.invoices.filter((inv) => {
    const display = resolveInvoiceStatus(inv, asOf)
    return display !== 'Cancelled' && display !== 'Settled'
  })

  const arOutstanding = openInvoices.reduce((sum, inv) => sum + inv.arOutstanding, 0)
  const overdue = openInvoices
    .filter((inv) => resolveInvoiceStatus(inv, asOf) === 'Overdue')
    .reduce((sum, inv) => sum + inv.arOutstanding, 0)

  const receivedInvoices = input.invoices
    .filter((inv) => resolveInvoiceStatus(inv, asOf) === 'Settled')
    .filter((inv) => sameMonth(inv.dueDate, asOf) || sameMonth(inv.issueDate, asOf))
    .reduce((sum, inv) => sum + inv.amount, 0)

  const receivedDeposits = input.quotations
    .filter((quote) => quote.depositReceived > 0)
    .filter((quote) => sameMonth(quote.dueDate, asOf) || sameMonth(quote.issueDate, asOf))
    .reduce((sum, quote) => sum + quote.depositReceived, 0)

  const depositFromQuotes = input.quotations
    .filter((quote) => sameMonth(quote.dueDate, asOf))
    .reduce(
      (sum, quote) => sum + Math.max(0, quote.depositRequired - quote.depositReceived),
      0,
    )

  const depositFromInvoices = openInvoices
    .filter((inv) => sameMonth(inv.dueDate, asOf))
    .reduce(
      (sum, inv) => sum + Math.max(0, inv.depositRequired - inv.depositReceived),
      0,
    )

  const unscheduled = buildUnscheduledQuotations({
    quotations: input.quotations,
    invoices: input.invoices,
    projects: input.projects,
    clients: input.clients,
  }).reduce((sum, row) => sum + row.unscheduled, 0)

  let expectedThisMonth = current?.inflow ?? 0
  let depositExpectedThisMonth = (current?.quotationDeposits ?? 0) + depositFromQuotes + depositFromInvoices
  let expectedNext3Months = next3.reduce((sum, row) => sum + row.inflow, 0)
  let receivedThisMonth = receivedInvoices + receivedDeposits

  if (input.filters.source === 'planned') {
    receivedThisMonth = 0
  } else if (input.filters.source === 'ar') {
    expectedThisMonth = current?.bookedAr ?? arOutstanding
    depositExpectedThisMonth = depositFromInvoices
    expectedNext3Months = input.rows
      .slice(0, 3)
      .reduce((sum, row) => sum + row.bookedAr, 0)
    receivedThisMonth = 0
  } else if (input.filters.source === 'received') {
    expectedThisMonth = receivedThisMonth
    depositExpectedThisMonth = receivedDeposits
    expectedNext3Months = receivedThisMonth
  }

  if (input.filters.paymentType === 'deposit') {
    expectedThisMonth = depositExpectedThisMonth
  } else if (
    input.filters.paymentType === 'final_balance' ||
    input.filters.paymentType === 'progress'
  ) {
    depositExpectedThisMonth = 0
  }

  if (input.filters.overdueOnly) {
    expectedThisMonth = overdue
    expectedNext3Months = overdue
  }

  return {
    expectedThisMonth,
    depositExpectedThisMonth,
    expectedNext3Months,
    arOutstanding,
    overdue,
    receivedThisMonth,
    unscheduledLiveAmount: unscheduled,
  }
}

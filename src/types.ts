export const PIPELINE_STAGES = [
  'Engaged',
  'Interested',
  'Verbally Confirmed',
  'Proposal Preparation',
  'Applied QEF',
  'QEF Approved, Awaiting Tender',
  'ZERO2 Submitted Tender',
  'ZERO2 Tender Appointed',
  'Commercially Confirmed / Won',
  'Onboarding / Live',
  'On Hold',
  'Lost',
] as const

export type PipelineStage = (typeof PIPELINE_STAGES)[number]

export type QefType = 'QEF' | 'Non-QEF' | 'Partial QEF' | 'N/A'

export type ClientType = 'Enterprise' | 'NGO' | 'Education' | 'Government' | 'Other'

export const CLIENT_TYPES: ClientType[] = [
  'Enterprise',
  'NGO',
  'Education',
  'Government',
  'Other',
]

export type QuotationStatus =
  | 'Live'
  | 'Draft'
  | 'Sent'
  | 'Accepted'
  | 'Rejected'
  | 'Superseded'

export const QUOTATION_STATUSES: QuotationStatus[] = [
  'Live',
  'Draft',
  'Sent',
  'Accepted',
  'Rejected',
  'Superseded',
]

/** Statuses treated as commercially “live” for KPI rollups. */
export const LIVE_QUOTATION_STATUSES: QuotationStatus[] = [
  'Live',
  'Sent',
  'Accepted',
]

export type DepositStatusFilter =
  | 'any'
  | 'outstanding'
  | 'partial'
  | 'received'
  | 'na'

export type ArStatusFilter = 'any' | 'outstanding' | 'cleared'

export interface Client {
  id: string
  chineseName: string
  englishName: string
  clientType: ClientType
  district: string
  address: string
  phone: string
  email: string
  website: string
  primaryContact: string
  firstContactDate: string
}

export interface Project {
  id: string
  name: string
  clientId: string
  district: string
  primaryPic: string
  currentStage: PipelineStage
  expectedRevenueHkd: number
  qefType: QefType
  qefAmount: number
  leadSource: string
  leadDate: string
  firstContactDate: string
  followUpDeadline: string
  tenderMilestones: string
  isDraft: boolean
}

export interface QuotationSnapshot {
  revision: number
  status: QuotationStatus
  amount: number
  depositRequired: number
  depositReceived: number
  balanceReceived: number
  balance: number
  arOutstanding: number
  issueDate: string
  dueDate: string
  snapshotAt: string
  note?: string
}

export interface Quotation {
  id: string
  projectId: string
  referenceNo: string
  status: QuotationStatus
  amount: number
  depositRequired: number
  depositReceived: number
  /** Balance (post-deposit) payments received. */
  balanceReceived: number
  depositOutstanding: number
  balanceOutstanding: number
  balance: number
  arOutstanding: number
  issueDate: string
  dueDate: string
  revision: number
  /** Reference of the quotation this revises, if any. */
  revisionOf?: string
  isOfficial: boolean
  snapshots: QuotationSnapshot[]
}

export type InvoiceStatus = 'Issued' | 'Settled' | 'Overdue' | 'Cancelled'

export const INVOICE_STATUSES: InvoiceStatus[] = [
  'Issued',
  'Settled',
  'Overdue',
  'Cancelled',
]

export interface Invoice {
  id: string
  projectId: string
  referenceNo: string
  status: InvoiceStatus
  amount: number
  depositRequired: number
  depositReceived: number
  balance: number
  arOutstanding: number
  issueDate: string
  dueDate: string
  notes?: string
}

export interface CashflowAssumptions {
  horizonMonths: number
  collectionLagDays: number
  depositRate: number
  monthlyOperatingCost: number
  qefDisbursementLagMonths: number
  pipelineConversionRate: number
  startingCash: number
}

export const DEFAULT_CASHFLOW_ASSUMPTIONS: CashflowAssumptions = {
  horizonMonths: 12,
  collectionLagDays: 30,
  depositRate: 0.2,
  monthlyOperatingCost: 85000,
  qefDisbursementLagMonths: 2,
  pipelineConversionRate: 0.55,
  startingCash: 420000,
}

/** Early / WIP stages most common on draft deals. */
export const DRAFT_FOCUSED_STAGES: PipelineStage[] = [
  'Engaged',
  'Interested',
  'Verbally Confirmed',
  'Proposal Preparation',
  'On Hold',
]

export type CalendarKind = 'operation' | 'tech'

export type CalendarCategory =
  | 'Site Visit'
  | 'Installation'
  | 'Training'
  | 'Maintenance'
  | 'Meeting'
  | 'Deadline'
  | 'Support'
  | 'Other'

export const CALENDAR_CATEGORIES: CalendarCategory[] = [
  'Site Visit',
  'Installation',
  'Training',
  'Maintenance',
  'Meeting',
  'Deadline',
  'Support',
  'Other',
]

export interface CalendarEvent {
  id: string
  title: string
  date: string
  endDate?: string
  category: CalendarCategory
  kind: CalendarKind
  clientId?: string
  projectId?: string
  location?: string
  notes?: string
}

export interface AppSettings {
  companyName: string
  fiscalYearStartMonth: number
  showDemoBanners: boolean
  autoMarkOverdueInvoices: boolean
  compactTables: boolean
  defaultHorizonMonths: number
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  companyName: 'ZERO2 School Operations',
  fiscalYearStartMonth: 4,
  showDemoBanners: true,
  autoMarkOverdueInvoices: true,
  compactTables: false,
  defaultHorizonMonths: 12,
}

export interface AppData {
  clients: Client[]
  projects: Project[]
  quotations: Quotation[]
  invoices: Invoice[]
  cashflowAssumptions: CashflowAssumptions
  calendarEvents: CalendarEvent[]
  settings: AppSettings
}

export function quotationFinancials(input: {
  amount: number
  depositRequired: number
  depositReceived: number
  balanceReceived?: number
}): {
  balanceReceived: number
  depositOutstanding: number
  balanceOutstanding: number
  balance: number
  arOutstanding: number
} {
  const balanceReceived = Math.max(0, input.balanceReceived ?? 0)
  const depositOutstanding = Math.max(
    0,
    input.depositRequired - input.depositReceived,
  )
  const balancePortion = Math.max(0, input.amount - input.depositRequired)
  const balanceOutstanding = Math.max(0, balancePortion - balanceReceived)
  const balance = Math.max(
    0,
    input.amount - input.depositReceived - balanceReceived,
  )
  const arOutstanding = depositOutstanding + balanceOutstanding
  return {
    balanceReceived,
    depositOutstanding,
    balanceOutstanding,
    balance,
    arOutstanding,
  }
}

/** Display helper: unpaid / unset received amounts render as N/A. */
export function formatReceivedOrNa(
  amount: number,
  format: (n: number) => string,
): string {
  if (!amount || amount <= 0) return 'N/A'
  return format(amount)
}

export function invoiceFinancials(input: {
  amount: number
  depositRequired?: number
  depositReceived: number
}): { balance: number; arOutstanding: number } {
  const finance = quotationFinancials({
    amount: input.amount,
    depositRequired: input.depositRequired ?? 0,
    depositReceived: input.depositReceived,
    balanceReceived: 0,
  })
  return { balance: finance.balance, arOutstanding: finance.arOutstanding }
}

/** Display status: Issued past dueDate becomes Overdue. */
export function resolveInvoiceStatus(
  invoice: Pick<Invoice, 'status' | 'dueDate'>,
  today = new Date(),
): InvoiceStatus {
  if (invoice.status === 'Settled' || invoice.status === 'Cancelled') {
    return invoice.status
  }
  const due = new Date(`${invoice.dueDate}T00:00:00`)
  if (Number.isNaN(due.getTime())) return invoice.status
  const startOfToday = new Date(today)
  startOfToday.setHours(0, 0, 0, 0)
  if (due < startOfToday) return 'Overdue'
  return invoice.status === 'Overdue' ? 'Issued' : invoice.status
}

/** Positive = days until due; negative = days overdue. */
export function daysUntilDue(dueDate: string, today = new Date()): number | null {
  const due = new Date(`${dueDate}T00:00:00`)
  if (Number.isNaN(due.getTime())) return null
  const startOfToday = new Date(today)
  startOfToday.setHours(0, 0, 0, 0)
  const ms = due.getTime() - startOfToday.getTime()
  return Math.round(ms / (1000 * 60 * 60 * 24))
}

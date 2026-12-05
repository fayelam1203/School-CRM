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
  | 'Draft'
  | 'Sent'
  | 'Accepted'
  | 'Rejected'
  | 'Superseded'

export const QUOTATION_STATUSES: QuotationStatus[] = [
  'Draft',
  'Sent',
  'Accepted',
  'Rejected',
  'Superseded',
]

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
  balance: number
  arOutstanding: number
  issueDate: string
  dueDate: string
  revision: number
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
  depositReceived: number
}): { balance: number; arOutstanding: number } {
  const balance = Math.max(0, input.amount - input.depositReceived)
  return { balance, arOutstanding: balance }
}

export function invoiceFinancials(input: {
  amount: number
  depositReceived: number
}): { balance: number; arOutstanding: number } {
  return quotationFinancials(input)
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

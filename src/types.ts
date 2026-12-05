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

export interface Invoice {
  id: string
  projectId: string
  referenceNo: string
  status: 'Issued' | 'Settled' | 'Overdue' | 'Cancelled'
  amount: number
  depositRequired: number
  depositReceived: number
  balance: number
  arOutstanding: number
  issueDate: string
  dueDate: string
}

export interface AppData {
  clients: Client[]
  projects: Project[]
  quotations: Quotation[]
  invoices: Invoice[]
}

export function quotationFinancials(input: {
  amount: number
  depositReceived: number
}): { balance: number; arOutstanding: number } {
  const balance = Math.max(0, input.amount - input.depositReceived)
  return { balance, arOutstanding: balance }
}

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
  isDraft: boolean
}

export interface Quotation {
  id: string
  projectId: string
  referenceNo: string
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Superseded'
  amount: number
  depositRequired: number
  depositReceived: number
  issueDate: string
  dueDate: string
  revision: number
  isOfficial: boolean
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

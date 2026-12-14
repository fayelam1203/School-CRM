import type { ForecastFilters } from '../utils/cashflowSummary'

export interface CaptureCashflowItem {
  schoolId: string
  projectId: string
  pic: string
  stage: string
  quotationRef: string
  quotationStatus: string
  paymentType: string
  source: 'planned' | 'ar' | 'received'
  kind: 'overdue-ar' | 'unscheduled'
  amount: number
  dueDate: string
}

/** Capture-aligned fake rows. Default Live view totals match the hub screenshots. */
export const CAPTURE_CASHFLOW_ITEMS: CaptureCashflowItem[] = [
  {
    schoolId: 'cli-001',
    projectId: 'prj-001',
    pic: 'Alex Ng',
    stage: 'Proposal Preparation',
    quotationRef: 'NU-QU26-00091',
    quotationStatus: 'live',
    paymentType: 'deposit',
    source: 'ar',
    kind: 'overdue-ar',
    amount: 62400,
    dueDate: '2026-10-31',
  },
  {
    schoolId: 'cli-002',
    projectId: 'prj-005',
    pic: 'Betty Ho',
    stage: 'Commercially Confirmed / Won',
    quotationRef: 'NU-QU26-00060',
    quotationStatus: 'live',
    paymentType: 'final_balance',
    source: 'ar',
    kind: 'overdue-ar',
    amount: 51200,
    dueDate: '2026-11-08',
  },
  {
    schoolId: 'cli-007',
    projectId: 'prj-012',
    pic: 'Arthur Lam',
    stage: 'Proposal Preparation',
    quotationRef: 'NU-QU26-00108',
    quotationStatus: 'live',
    paymentType: 'deposit',
    source: 'ar',
    kind: 'overdue-ar',
    amount: 48740,
    dueDate: '2026-09-22',
  },
  {
    schoolId: 'cli-008',
    projectId: 'prj-013',
    pic: 'Arthur Lam',
    stage: 'Verbally Confirmed',
    quotationRef: 'NU-QU26-00105',
    quotationStatus: 'live',
    paymentType: 'progress',
    source: 'ar',
    kind: 'overdue-ar',
    amount: 42000,
    dueDate: '2026-11-19',
  },
  {
    schoolId: 'cli-001',
    projectId: 'prj-001',
    pic: 'Alex Ng',
    stage: 'Proposal Preparation',
    quotationRef: 'NU-QU26-00091',
    quotationStatus: 'live',
    paymentType: 'deposit',
    source: 'planned',
    kind: 'unscheduled',
    amount: 1240000,
    dueDate: '',
  },
  {
    schoolId: 'cli-002',
    projectId: 'prj-002',
    pic: 'Betty Ho',
    stage: 'Applied QEF',
    quotationRef: 'NU-QU26-00075',
    quotationStatus: 'live',
    paymentType: 'instalment',
    source: 'planned',
    kind: 'unscheduled',
    amount: 980000,
    dueDate: '',
  },
  {
    schoolId: 'cli-007',
    projectId: 'prj-012',
    pic: 'Arthur Lam',
    stage: 'Proposal Preparation',
    quotationRef: 'NU-QU26-00108',
    quotationStatus: 'live',
    paymentType: 'deposit',
    source: 'planned',
    kind: 'unscheduled',
    amount: 865500,
    dueDate: '',
  },
  {
    schoolId: 'cli-008',
    projectId: 'prj-013',
    pic: 'Arthur Lam',
    stage: 'Verbally Confirmed',
    quotationRef: 'NU-QU26-00105',
    quotationStatus: 'live',
    paymentType: 'progress',
    source: 'planned',
    kind: 'unscheduled',
    amount: 742600,
    dueDate: '',
  },
  {
    schoolId: 'cli-003',
    projectId: 'prj-003',
    pic: 'Alex Ng',
    stage: 'Interested',
    quotationRef: 'NU-QU26-00088',
    quotationStatus: 'live',
    paymentType: 'other',
    source: 'planned',
    kind: 'unscheduled',
    amount: 632000,
    dueDate: '',
  },
]

export interface CaptureMonthRow {
  key: string
  label: string
  overdue: boolean
  expectedDeposit: number
  expectedOther: number
  arDue: number
  totalExpected: number
  actualReceived: number
  remainingExpected: number
  schools: number
  quotations: number
  openInvoices: number
}

export interface CaptureCashflowView {
  expectedThisMonth: number
  depositExpectedThisMonth: number
  expectedNext3Months: number
  arOutstanding: number
  overdue: number
  receivedThisMonth: number
  unscheduledLiveAmount: number
  months: CaptureMonthRow[]
  tableRows: CaptureMonthRow[]
}

function itemMatches(item: CaptureCashflowItem, filters: ForecastFilters): boolean {
  if (filters.schoolId && item.schoolId !== filters.schoolId) return false
  if (filters.pic && item.pic !== filters.pic) return false
  if (filters.stage && item.stage !== filters.stage) return false
  if (filters.quotationStatus && item.quotationStatus !== filters.quotationStatus) return false
  if (filters.paymentType && item.paymentType !== filters.paymentType) return false
  if (filters.source && item.source !== filters.source) return false
  if (filters.overdueOnly && item.kind !== 'overdue-ar') return false
  return true
}

function emptyMonth(key: string, label: string, overdue = false): CaptureMonthRow {
  return {
    key,
    label,
    overdue,
    expectedDeposit: 0,
    expectedOther: 0,
    arDue: 0,
    totalExpected: 0,
    actualReceived: 0,
    remainingExpected: 0,
    schools: 0,
    quotations: 0,
    openInvoices: 0,
  }
}

export function buildCaptureCashflowView(
  filters: ForecastFilters,
  asOf = new Date(),
): CaptureCashflowView {
  const items = CAPTURE_CASHFLOW_ITEMS.filter((item) => itemMatches(item, filters))
  const overdueItems = items.filter((item) => item.kind === 'overdue-ar')
  const unscheduledItems = items.filter((item) => item.kind === 'unscheduled')
  const overdue = overdueItems.reduce((sum, item) => sum + item.amount, 0)
  const unscheduledLiveAmount = unscheduledItems.reduce((sum, item) => sum + item.amount, 0)

  const months: CaptureMonthRow[] = []
  const cursor = new Date(asOf.getFullYear(), asOf.getMonth(), 1)
  for (let i = 0; i < filters.horizonMonths; i += 1) {
    const label = cursor.toLocaleDateString('en-HK', { month: 'short', year: 'numeric' })
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`
    months.push(emptyMonth(key, label))
    cursor.setMonth(cursor.getMonth() + 1)
  }

  const overdueRow = emptyMonth('overdue', 'Overdue', true)
  overdueRow.arDue = overdue
  overdueRow.totalExpected = overdue
  overdueRow.remainingExpected = overdue
  overdueRow.schools = new Set(overdueItems.map((item) => item.schoolId)).size
  overdueRow.quotations = new Set(overdueItems.map((item) => item.quotationRef)).size
  overdueRow.openInvoices = overdueItems.length

  const expectedThisMonth = months[0]?.totalExpected ?? 0
  const depositExpectedThisMonth = months[0]?.expectedDeposit ?? 0
  const expectedNext3Months = months
    .slice(0, 3)
    .reduce((sum, row) => sum + row.totalExpected, 0)

  return {
    expectedThisMonth,
    depositExpectedThisMonth,
    expectedNext3Months,
    arOutstanding: overdue,
    overdue,
    receivedThisMonth: 0,
    unscheduledLiveAmount,
    months,
    tableRows: [overdueRow, ...months],
  }
}

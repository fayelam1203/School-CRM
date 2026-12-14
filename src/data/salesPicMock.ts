export const DASHBOARD_PICS = ['Alex Ng', 'Betty Ho', 'Chris Lam', 'Arthur Lam'] as const
export type DashboardPic = (typeof DASHBOARD_PICS)[number]

export type SalesTimeView = 'weekly' | 'monthly' | 'quarterly' | 'lifetime'

export type SalesLead = {
  id: string
  school: string
  schoolZh?: string
  title: string
  pic: DashboardPic
  leadDate: string
  stage: string
  qefType: string
  expectedHkd: number
  confirmedHkd: number
  wonDate?: string
}

export type SalesMeeting = {
  id: string
  date: string
  school: string
  schoolZh?: string
  type: 'New Lead' | 'Re-sell' | 'Follow-up' | 'Unclassified'
  pic: DashboardPic
  project: string
  expectedHkd: number
  qefType: string
}

export type SalesReceipt = {
  id: string
  date: string
  school: string
  schoolZh?: string
  project: string
  pic: DashboardPic | 'Unassigned'
  amountHkd: number
  reference: string
}

export type SalesCollection = {
  id: string
  school: string
  schoolZh?: string
  pic: DashboardPic
  project: string
  amountHkd: number
  receivedHkd: number
  status: 'Expected' | 'Confirmed' | 'At Risk' | 'Received' | 'Partially Received'
  reason: string
  month: string
}

export type FollowUpRow = {
  pic: DashboardPic
  scheduledOpen: number
  overdue: number
  dueToday: number
  dueSoon: number
  noFollowUp: number
  oldestOverdue: string | null
  avgOverdueDays: number | null
}

export const SALES_LEADS: SalesLead[] = [
  {
    id: 'sl-1',
    school: 'SKH Primary School',
    title: 'Classroom Display Refresh',
    pic: 'Alex Ng',
    leadDate: '2026-12-14',
    stage: 'Engaged',
    qefType: 'QEF',
    expectedHkd: 168000,
    confirmedHkd: 0,
  },
  {
    id: 'sl-2',
    school: 'PLK Chu Ching Yen Primary School',
    title: 'Coding Club Starter Pack',
    pic: 'Arthur Lam',
    leadDate: '2026-12-16',
    stage: 'Interested',
    qefType: 'N/A',
    expectedHkd: 86000,
    confirmedHkd: 0,
  },
  {
    id: 'sl-3',
    school: 'TWGHs Secondary School',
    title: 'Staff Room Network Split',
    pic: 'Betty Ho',
    leadDate: '2026-12-17',
    stage: 'Proposal Preparation',
    qefType: 'Partial QEF',
    expectedHkd: 142000,
    confirmedHkd: 0,
  },
  {
    id: 'sl-4',
    school: '東華三院中學',
    schoolZh: '東華三院中學',
    title: 'Campus Wi-Fi Upgrade',
    pic: 'Betty Ho',
    leadDate: '2026-12-08',
    stage: 'Applied QEF',
    qefType: 'QEF',
    expectedHkd: 245000,
    confirmedHkd: 0,
  },
  {
    id: 'sl-5',
    school: '保良局朱正賢小學',
    title: 'Library Automation',
    pic: 'Betty Ho',
    leadDate: '2026-11-02',
    stage: 'Commercially Confirmed / Won',
    qefType: 'QEF',
    expectedHkd: 390000,
    confirmedHkd: 390000,
    wonDate: '2026-12-09',
  },
  {
    id: 'sl-6',
    school: '佛教茂峰法師紀念中學',
    schoolZh: '佛教茂峰法師紀念中學',
    title: '校園廣播系統升級',
    pic: 'Betty Ho',
    leadDate: '2026-11-05',
    stage: 'Verbally Confirmed',
    qefType: 'QEF',
    expectedHkd: 310000,
    confirmedHkd: 0,
  },
  {
    id: 'sl-7',
    school: 'ZERO2 Partner Co',
    title: 'EdTech Partner Bundle',
    pic: 'Alex Ng',
    leadDate: '2026-11-18',
    stage: 'Interested',
    qefType: 'Non-QEF',
    expectedHkd: 180000,
    confirmedHkd: 0,
  },
  {
    id: 'sl-8',
    school: '香港青年協會',
    title: 'Youth Space Soft Skills Lab',
    pic: 'Chris Lam',
    leadDate: '2026-11-21',
    stage: 'Engaged',
    qefType: 'N/A',
    expectedHkd: 95000,
    confirmedHkd: 0,
  },
  {
    id: 'sl-9',
    school: '聖公會小學',
    title: 'STEM Lab Refresh',
    pic: 'Alex Ng',
    leadDate: '2026-10-12',
    stage: 'QEF Approved, Awaiting Tender',
    qefType: 'QEF',
    expectedHkd: 420000,
    confirmedHkd: 0,
  },
  {
    id: 'sl-10',
    school: 'HKFYG Youth Space',
    title: 'Youth Hub AV Fit-out',
    pic: 'Alex Ng',
    leadDate: '2026-10-28',
    stage: 'Onboarding / Live',
    qefType: 'Partial QEF',
    expectedHkd: 210000,
    confirmedHkd: 210000,
    wonDate: '2026-11-27',
  },
]

export const SALES_MEETINGS: SalesMeeting[] = [
  {
    id: 'sm-1',
    date: '2026-12-14',
    school: 'SKH Primary School',
    type: 'New Lead',
    pic: 'Alex Ng',
    project: 'Classroom Display Refresh',
    expectedHkd: 168000,
    qefType: 'QEF',
  },
  {
    id: 'sm-2',
    date: '2026-12-15',
    school: 'TWGHs Secondary School',
    schoolZh: '東華三院中學',
    type: 'Follow-up',
    pic: 'Betty Ho',
    project: 'Campus Wi-Fi Upgrade',
    expectedHkd: 245000,
    qefType: 'QEF',
  },
  {
    id: 'sm-3',
    date: '2026-12-16',
    school: 'PLK Chu Ching Yen Primary School',
    type: 'New Lead',
    pic: 'Arthur Lam',
    project: 'Coding Club Starter Pack',
    expectedHkd: 86000,
    qefType: 'N/A',
  },
  {
    id: 'sm-4',
    date: '2026-12-17',
    school: 'TWGHs Secondary School',
    type: 'Re-sell',
    pic: 'Betty Ho',
    project: 'Staff Room Network Split',
    expectedHkd: 142000,
    qefType: 'Partial QEF',
  },
  {
    id: 'sm-5',
    date: '2026-12-18',
    school: 'HKFYG Youth Space',
    type: 'Follow-up',
    pic: 'Alex Ng',
    project: 'Youth Hub AV Fit-out',
    expectedHkd: 210000,
    qefType: 'Partial QEF',
  },
  {
    id: 'sm-6',
    date: '2026-11-20',
    school: '東華三院中學',
    schoolZh: '東華三院中學',
    type: 'Re-sell',
    pic: 'Betty Ho',
    project: 'Library Automation',
    expectedHkd: 390000,
    qefType: 'QEF',
  },
  {
    id: 'sm-7',
    date: '2026-11-08',
    school: '佛教茂峰法師紀念中學',
    schoolZh: '佛教茂峰法師紀念中學',
    type: 'New Lead',
    pic: 'Betty Ho',
    project: '校園廣播系統升級',
    expectedHkd: 310000,
    qefType: 'QEF',
  },
  {
    id: 'sm-8',
    date: '2026-10-16',
    school: '聖公會小學',
    type: 'Unclassified',
    pic: 'Chris Lam',
    project: 'Smart Classroom Pilot',
    expectedHkd: 150000,
    qefType: 'N/A',
  },
]

export const SALES_RECEIPTS: SalesReceipt[] = [
  {
    id: 'sr-1',
    date: '2026-12-10',
    school: '保良局朱正賢小學',
    project: 'Library Automation',
    pic: 'Betty Ho',
    amountHkd: 195000,
    reference: 'Deposit received',
  },
  {
    id: 'sr-2',
    date: '2026-12-12',
    school: 'HKFYG Youth Space',
    project: 'Youth Hub AV Fit-out',
    pic: 'Alex Ng',
    amountHkd: 84000,
    reference: 'Interim payment',
  },
  {
    id: 'sr-3',
    date: '2026-11-28',
    school: 'HKFYG Youth Space',
    project: 'Youth Hub AV Fit-out',
    pic: 'Alex Ng',
    amountHkd: 63000,
    reference: 'Deposit received',
  },
  {
    id: 'sr-4',
    date: '2026-12-18',
    school: 'SKH Primary School',
    project: 'Classroom Display Refresh',
    pic: 'Unassigned',
    amountHkd: 20000,
    reference: 'Unallocated receipt',
  },
]

export const SALES_COLLECTIONS: SalesCollection[] = [
  {
    id: 'sc-1',
    school: '保良局朱正賢小學',
    pic: 'Betty Ho',
    project: 'Library Automation',
    amountHkd: 390000,
    receivedHkd: 195000,
    status: 'Partially Received',
    reason: 'Deposit collected; balance due after install',
    month: '2026-12',
  },
  {
    id: 'sc-2',
    school: 'HKFYG Youth Space',
    pic: 'Alex Ng',
    project: 'Youth Hub AV Fit-out',
    amountHkd: 210000,
    receivedHkd: 147000,
    status: 'Partially Received',
    reason: 'Second instalment received',
    month: '2026-12',
  },
  {
    id: 'sc-3',
    school: 'TWGHs Secondary School',
    schoolZh: '東華三院中學',
    pic: 'Betty Ho',
    project: 'Campus Wi-Fi Upgrade',
    amountHkd: 122500,
    receivedHkd: 0,
    status: 'At Risk',
    reason: 'QEF approval still pending',
    month: '2026-12',
  },
  {
    id: 'sc-4',
    school: 'SKH Primary School',
    pic: 'Alex Ng',
    project: 'Classroom Display Refresh',
    amountHkd: 84000,
    receivedHkd: 0,
    status: 'Expected',
    reason: 'Deposit expected after proposal',
    month: '2026-12',
  },
]

export const FOLLOW_UP_HEALTH: FollowUpRow[] = [
  {
    pic: 'Betty Ho',
    scheduledOpen: 5,
    overdue: 2,
    dueToday: 1,
    dueSoon: 2,
    noFollowUp: 1,
    oldestOverdue: '2026-12-04',
    avgOverdueDays: 6.5,
  },
  {
    pic: 'Alex Ng',
    scheduledOpen: 4,
    overdue: 1,
    dueToday: 0,
    dueSoon: 2,
    noFollowUp: 0,
    oldestOverdue: '2026-12-09',
    avgOverdueDays: 5,
  },
  {
    pic: 'Chris Lam',
    scheduledOpen: 2,
    overdue: 0,
    dueToday: 1,
    dueSoon: 1,
    noFollowUp: 1,
    oldestOverdue: null,
    avgOverdueDays: null,
  },
  {
    pic: 'Arthur Lam',
    scheduledOpen: 3,
    overdue: 1,
    dueToday: 0,
    dueSoon: 1,
    noFollowUp: 0,
    oldestOverdue: '2026-12-11',
    avgOverdueDays: 3,
  },
]

export const TASK_DONE_BY_PIC: Record<DashboardPic, number> = {
  'Betty Ho': 4,
  'Alex Ng': 3,
  'Chris Lam': 2,
  'Arthur Lam': 2,
}

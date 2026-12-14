export type ReportEvent = {
  id: string
  title: string
  date: string
  category: string
  school: string
  pic: string
  time?: string
}

export type ReportLead = {
  id: string
  title: string
  school: string
  pic: string
  date: string
  expectedHkd: number
  qefHkd: number
  confirmedHkd: number
  stage: string
  leadSource: string
}

export type ReportMilestone = {
  id: string
  title: string
  school: string
  pic: string
  date: string
  group: 'New leads' | 'QEF submissions' | 'QEF approvals' | 'Commercially won'
}

export type WeekDayActivity = {
  date: string
  pic: string
  opps: number
  tasksCreated: number
  tasksCompleted: number
  qefSubs: number
  qefApps: number
}

export const REPORT_PICS = ['All PICs', 'Alex Ng', 'Betty Ho', 'Chris Lam', 'Arthur Lam'] as const

/** Capture order for Monthly Pipeline and Dashboard Projects by Stage. */
export const CAPTURE_STAGE_ORDER = [
  'Applied QEF',
  'Engaged',
  'Interested',
  'Lost',
  'On Hold',
  'Onboarding / Live',
  'Proposal Preparation',
  'QEF Approved, Awaiting Tender',
  'Verbally Confirmed',
  'ZERO2 Submitted Tender',
  'ZERO2 Tender Appointed',
] as const

/** Capture-month overlay so Nov 2026 monthly movement looks populated. */
export const NOV_2026_STAGE_ROWS = [
  { stage: 'Applied QEF', count: 2, expected: 870000, qef: 750000, confirmed: 0 },
  { stage: 'Engaged', count: 4, expected: 620000, qef: 180000, confirmed: 0 },
  { stage: 'Interested', count: 5, expected: 910000, qef: 250000, confirmed: 0 },
  { stage: 'Lost', count: 1, expected: 120000, qef: 0, confirmed: 0 },
  { stage: 'On Hold', count: 2, expected: 635000, qef: 400000, confirmed: 0 },
  { stage: 'Onboarding / Live', count: 1, expected: 390000, qef: 0, confirmed: 390000 },
  { stage: 'Proposal Preparation', count: 4, expected: 1152200, qef: 350000, confirmed: 0 },
  { stage: 'QEF Approved, Awaiting Tender', count: 1, expected: 540000, qef: 400000, confirmed: 0 },
  { stage: 'Verbally Confirmed', count: 3, expected: 791000, qef: 200000, confirmed: 0 },
  { stage: 'ZERO2 Submitted Tender', count: 1, expected: 390000, qef: 0, confirmed: 0 },
  { stage: 'ZERO2 Tender Appointed', count: 1, expected: 390000, qef: 0, confirmed: 390000 },
]

export const NOV_2026_MILESTONES: ReportMilestone[] = [
  {
    id: 'nl-1',
    title: '校園廣播系統升級',
    school: '佛教茂峰法師紀念中學',
    pic: 'Betty Ho',
    date: '2026-11-05',
    group: 'New leads',
  },
  {
    id: 'nl-2',
    title: 'Maker Space Concept',
    school: '東華三院中學',
    pic: 'Betty Ho',
    date: '2026-11-02',
    group: 'New leads',
  },
  {
    id: 'nl-3',
    title: 'EdTech Partner Bundle',
    school: 'ZERO2 Partner Co',
    pic: 'Alex Ng',
    date: '2026-11-18',
    group: 'New leads',
  },
  {
    id: 'nl-4',
    title: 'Youth Space Soft Skills Lab',
    school: '香港青年協會',
    pic: 'Chris Lam',
    date: '2026-11-21',
    group: 'New leads',
  },
  {
    id: 'nl-5',
    title: 'Library AV Refresh',
    school: '保良局朱正賢小學',
    pic: 'Arthur Lam',
    date: '2026-11-24',
    group: 'New leads',
  },
  {
    id: 'qs-1',
    title: 'Campus Wi-Fi Upgrade QEF pack',
    school: '東華三院中學',
    pic: 'Betty Ho',
    date: '2026-11-08',
    group: 'QEF submissions',
  },
  {
    id: 'qs-2',
    title: 'STEM Lab Refresh QEF pack',
    school: '聖公會小學',
    pic: 'Alex Ng',
    date: '2026-11-14',
    group: 'QEF submissions',
  },
  {
    id: 'qa-1',
    title: 'Library Automation QEF approval',
    school: '東華三院中學',
    pic: 'Betty Ho',
    date: '2026-11-20',
    group: 'QEF approvals',
  },
  {
    id: 'cw-1',
    title: 'Library Automation commercially won',
    school: '東華三院中學',
    pic: 'Betty Ho',
    date: '2026-11-27',
    group: 'Commercially won',
  },
]

export const WEEK_EVENTS: ReportEvent[] = [
  {
    id: 'we-1',
    title: 'SKH lab walkthrough',
    date: '2026-12-14',
    category: 'Site Visit',
    school: 'SKH Primary School',
    pic: 'Alex Ng',
    time: '10:00',
  },
  {
    id: 'we-2',
    title: 'Parent portal staging deploy',
    date: '2026-12-15',
    category: 'Support',
    school: 'SKH Primary School',
    pic: 'Chris Lam',
    time: '14:30',
  },
  {
    id: 'we-3',
    title: 'QEF liaison call',
    date: '2026-12-15',
    category: 'Meeting',
    school: 'TWGHs Secondary School',
    pic: 'Betty Ho',
    time: '16:00',
  },
  {
    id: 'we-4',
    title: 'Tender Q&A with PTA',
    date: '2026-12-16',
    category: 'Meeting',
    school: 'PLK Chu Ching Yen Primary School',
    pic: 'Arthur Lam',
    time: '11:00',
  },
  {
    id: 'we-5',
    title: 'Wi-Fi AP cutover window',
    date: '2026-12-17',
    category: 'Installation',
    school: 'TWGHs Secondary School',
    pic: 'Betty Ho',
    time: '19:00',
  },
  {
    id: 'we-6',
    title: 'Youth Hub AV snag list',
    date: '2026-12-18',
    category: 'Site Visit',
    school: 'HKFYG Youth Space',
    pic: 'Alex Ng',
    time: '09:30',
  },
  {
    id: 'we-7',
    title: 'Quote revision review',
    date: '2026-12-18',
    category: 'Meeting',
    school: 'Buddhist Mau Fung Memorial College',
    pic: 'Arthur Lam',
    time: '15:00',
  },
]

export const WEEK_PROJECTS: ReportLead[] = [
  {
    id: 'wp-1',
    title: 'Classroom Display Refresh',
    school: 'SKH Primary School',
    pic: 'Alex Ng',
    date: '2026-12-14',
    expectedHkd: 168000,
    qefHkd: 120000,
    confirmedHkd: 0,
    stage: 'Engaged',
    leadSource: 'Existing client',
  },
  {
    id: 'wp-2',
    title: 'Coding Club Starter Pack',
    school: 'PLK Chu Ching Yen Primary School',
    pic: 'Arthur Lam',
    date: '2026-12-16',
    expectedHkd: 86000,
    qefHkd: 0,
    confirmedHkd: 0,
    stage: 'Interested',
    leadSource: 'Referral',
  },
  {
    id: 'wp-3',
    title: 'Staff Room Network Split',
    school: 'TWGHs Secondary School',
    pic: 'Betty Ho',
    date: '2026-12-17',
    expectedHkd: 142000,
    qefHkd: 0,
    confirmedHkd: 0,
    stage: 'Proposal Preparation',
    leadSource: 'Upsell',
  },
]

export const DEC_2026_MILESTONES: ReportMilestone[] = [
  {
    id: 'dl-1',
    title: 'Classroom Display Refresh',
    school: 'SKH Primary School',
    pic: 'Alex Ng',
    date: '2026-12-14',
    group: 'New leads',
  },
  {
    id: 'dl-2',
    title: 'Coding Club Starter Pack',
    school: 'PLK Chu Ching Yen Primary School',
    pic: 'Arthur Lam',
    date: '2026-12-16',
    group: 'New leads',
  },
  {
    id: 'dl-3',
    title: 'Staff Room Network Split',
    school: 'TWGHs Secondary School',
    pic: 'Betty Ho',
    date: '2026-12-17',
    group: 'New leads',
  },
  {
    id: 'dq-1',
    title: 'Campus Wi-Fi Upgrade QEF pack',
    school: 'TWGHs Secondary School',
    pic: 'Betty Ho',
    date: '2026-12-08',
    group: 'QEF submissions',
  },
  {
    id: 'da-1',
    title: 'Library Automation QEF approval',
    school: 'TWGHs Secondary School',
    pic: 'Betty Ho',
    date: '2026-12-11',
    group: 'QEF approvals',
  },
  {
    id: 'dc-1',
    title: 'Library Automation commercially won',
    school: 'TWGHs Secondary School',
    pic: 'Betty Ho',
    date: '2026-12-09',
    group: 'Commercially won',
  },
]

export const WEEK_DAY_ACTIVITY: WeekDayActivity[] = [
  { date: '2026-12-14', pic: 'Alex Ng', opps: 1, tasksCreated: 2, tasksCompleted: 1, qefSubs: 0, qefApps: 0 },
  { date: '2026-12-15', pic: 'Chris Lam', opps: 0, tasksCreated: 1, tasksCompleted: 2, qefSubs: 0, qefApps: 0 },
  { date: '2026-12-15', pic: 'Betty Ho', opps: 0, tasksCreated: 1, tasksCompleted: 0, qefSubs: 1, qefApps: 0 },
  { date: '2026-12-16', pic: 'Arthur Lam', opps: 1, tasksCreated: 2, tasksCompleted: 1, qefSubs: 0, qefApps: 0 },
  { date: '2026-12-17', pic: 'Betty Ho', opps: 1, tasksCreated: 1, tasksCompleted: 2, qefSubs: 0, qefApps: 1 },
  { date: '2026-12-18', pic: 'Alex Ng', opps: 0, tasksCreated: 1, tasksCompleted: 1, qefSubs: 0, qefApps: 0 },
  { date: '2026-12-18', pic: 'Arthur Lam', opps: 0, tasksCreated: 1, tasksCompleted: 0, qefSubs: 1, qefApps: 0 },
]

export const LEAD_SOURCE_ROWS = [
  { source: 'Referral', leads: 6, converted: 2, pipelineHkd: 980000 },
  { source: 'Existing client', leads: 5, converted: 3, pipelineHkd: 720000 },
  { source: 'School outreach', leads: 4, converted: 1, pipelineHkd: 540000 },
  { source: 'Event', leads: 3, converted: 1, pipelineHkd: 310000 },
  { source: 'Partner intro', leads: 3, converted: 0, pipelineHkd: 455000 },
  { source: 'Cold outreach', leads: 2, converted: 0, pipelineHkd: 620000 },
  { source: 'Tender', leads: 2, converted: 1, pipelineHkd: 390000 },
]

export const PIC_SCORECARD = [
  { pic: 'Betty Ho', live: 4, created: 3, won: 1, events: 6, pipelineHkd: 1516500 },
  { pic: 'Alex Ng', live: 3, created: 2, won: 1, events: 5, pipelineHkd: 965000 },
  { pic: 'Arthur Lam', live: 2, created: 2, won: 0, events: 4, pipelineHkd: 710200 },
  { pic: 'Chris Lam', live: 2, created: 1, won: 0, events: 3, pipelineHkd: 245000 },
]

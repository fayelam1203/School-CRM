export const LEAD_SOURCE_KEYS = [
  'DIRECT_RELATIONSHIP',
  'ZERO2_EVENT',
  'EXTERNAL_PARTNER_REFERRAL',
  'SCHOOL_REFERRAL',
  'OUTBOUND_SALES',
  'INBOUND_ENQUIRY',
  'NOT_SPECIFIED',
] as const

export type LeadSourceKey = (typeof LEAD_SOURCE_KEYS)[number]

export const LEAD_SOURCE_LABELS: Record<LeadSourceKey, string> = {
  DIRECT_RELATIONSHIP: 'Direct Relationship',
  ZERO2_EVENT: 'ZERO2 Event',
  EXTERNAL_PARTNER_REFERRAL: 'External Partner Referral',
  SCHOOL_REFERRAL: 'School Referral',
  OUTBOUND_SALES: 'Outbound Sales',
  INBOUND_ENQUIRY: 'Inbound Enquiry',
  NOT_SPECIFIED: 'Not Yet Specified',
}

export type LeadSourceProject = {
  id: string
  title: string
  school: string
  leadDate: string
  stage: string
  source: LeadSourceKey
  expectedHkd: number
  pic: 'Alex Ng' | 'Betty Ho' | 'Chris Lam' | 'Elsa Lam'
  eventId?: string
  partnerId?: string
  converted?: boolean
  detail: string
}

export type LeadSourceEvent = {
  id: string
  label: string
  date: string
  active: boolean
}

export type LeadSourcePartner = {
  id: string
  name: string
}

export const LEAD_SOURCE_EVENTS: LeadSourceEvent[] = [
  { id: 'ev-3', label: '15-JAN-26 Luncheon - 01-2026', date: '2026-01-15', active: true },
  { id: 'ev-2', label: '12-MAR-26 Luncheon - 03-2026', date: '2026-03-12', active: true },
  { id: 'ev-1', label: '9-JUL-26 Luncheon - 07-2026', date: '2026-07-09', active: true },
]

export const LEAD_SOURCE_PARTNERS: LeadSourcePartner[] = [
  { id: 'pa-1', name: 'Parenting Headline' },
  { id: 'pa-2', name: 'The WGO' },
]

export const LEAD_SOURCE_PROJECTS: LeadSourceProject[] = [
  {
    id: 'ls-1',
    title: 'Library Automation',
    school: 'PLK Chu Ching Yen Primary School',
    leadDate: '2026-01-18',
    stage: 'Onboarding / Live',
    source: 'ZERO2_EVENT',
    expectedHkd: 390000,
    pic: 'Betty Ho',
    eventId: 'ev-3',
    converted: true,
    detail: 'Sales income · referred by 保良局朱正賢小學',
  },
  {
    id: 'ls-2',
    title: 'Parent Portal Phase 2',
    school: 'SKH Primary School',
    leadDate: '2026-01-22',
    stage: 'On Hold',
    source: 'ZERO2_EVENT',
    expectedHkd: 95000,
    pic: 'Chris Lam',
    eventId: 'ev-3',
    detail: 'Referral school · SKH Primary School',
  },
  {
    id: 'ls-3',
    title: 'Youth Hub AV Fit-out',
    school: 'HKFYG Youth Space',
    leadDate: '2026-03-16',
    stage: 'Verbally Confirmed',
    source: 'ZERO2_EVENT',
    expectedHkd: 275000,
    pic: 'Alex Ng',
    eventId: 'ev-2',
    detail: 'Sales income · referred by 青協青年空間',
  },
  {
    id: 'ls-4',
    title: 'STEM Lab Refresh 2026',
    school: 'SKH Primary School',
    leadDate: '2026-07-12',
    stage: 'Proposal Preparation',
    source: 'ZERO2_EVENT',
    expectedHkd: 480000,
    pic: 'Alex Ng',
    eventId: 'ev-1',
    detail: 'Sales income · referred by 聖公會小學',
  },
  {
    id: 'ls-5',
    title: 'Campus Wi-Fi Upgrade',
    school: 'TWGHs Secondary School',
    leadDate: '2026-07-14',
    stage: 'Applied QEF',
    source: 'ZERO2_EVENT',
    expectedHkd: 620000,
    pic: 'Betty Ho',
    eventId: 'ev-1',
    detail: 'Referral school · 東華三院中學',
  },
  {
    id: 'ls-6',
    title: 'EdTech Partner Bundle',
    school: 'Insight EdTech Ltd',
    leadDate: '2026-11-18',
    stage: 'Proposal Preparation',
    source: 'EXTERNAL_PARTNER_REFERRAL',
    expectedHkd: 180000,
    pic: 'Alex Ng',
    partnerId: 'pa-1',
    converted: false,
    detail: 'Parenting Headline',
  },
  {
    id: 'ls-7',
    title: 'Youth Space Soft Skills Lab',
    school: 'HKFYG Youth Space',
    leadDate: '2026-10-12',
    stage: 'Verbally Confirmed',
    source: 'EXTERNAL_PARTNER_REFERRAL',
    expectedHkd: 98000,
    pic: 'Chris Lam',
    partnerId: 'pa-2',
    converted: true,
    detail: 'The WGO',
  },
  {
    id: 'ls-8',
    title: 'STEAM 流動教室套裝',
    school: 'Buddhist Mau Fung Memorial College',
    leadDate: '2026-09-28',
    stage: 'Verbally Confirmed',
    source: 'SCHOOL_REFERRAL',
    expectedHkd: 418000,
    pic: 'Elsa Lam',
    detail: 'Referral school · 佛教茂峰法師紀念中學',
  },
  {
    id: 'ls-9',
    title: '親子積木創客工作坊',
    school: 'PLK Chu Ching Yen Primary School',
    leadDate: '2026-10-20',
    stage: 'Proposal Preparation',
    source: 'SCHOOL_REFERRAL',
    expectedHkd: 292200,
    pic: 'Elsa Lam',
    detail: 'Referral school · 保良局朱正賢小學',
  },
  {
    id: 'ls-10',
    title: 'Smart Classroom Pilot',
    school: 'SKH Primary School',
    leadDate: '2026-10-08',
    stage: 'Engaged',
    source: 'DIRECT_RELATIONSHIP',
    expectedHkd: 150000,
    pic: 'Chris Lam',
    detail: 'Direct Relationship',
  },
  {
    id: 'ls-11',
    title: '校園廣播系統升級',
    school: 'PLK Chu Ching Yen Primary School',
    leadDate: '2026-11-05',
    stage: 'Interested',
    source: 'DIRECT_RELATIONSHIP',
    expectedHkd: 186500,
    pic: 'Betty Ho',
    detail: 'Direct Relationship',
  },
  {
    id: 'ls-12',
    title: 'Digital Learning Platform',
    school: 'TWGHs Secondary School',
    leadDate: '2026-11-20',
    stage: 'Interested',
    source: 'OUTBOUND_SALES',
    expectedHkd: 210000,
    pic: 'Alex Ng',
    detail: 'Outbound Sales',
  },
  {
    id: 'ls-13',
    title: 'Maker Space Concept',
    school: 'TWGHs Secondary School',
    leadDate: '2026-11-02',
    stage: 'Interested',
    source: 'INBOUND_ENQUIRY',
    expectedHkd: 320000,
    pic: 'Betty Ho',
    detail: 'Inbound Enquiry',
  },
  {
    id: 'ls-14',
    title: 'Curriculum Portal RFI',
    school: 'EDB Curriculum Development',
    leadDate: '2026-09-01',
    stage: 'On Hold',
    source: 'NOT_SPECIFIED',
    expectedHkd: 540000,
    pic: 'Betty Ho',
    detail: 'Not Yet Specified',
  },
  {
    id: 'ls-15',
    title: 'Classroom Display Refresh',
    school: 'SKH Primary School',
    leadDate: '2026-12-14',
    stage: 'Engaged',
    source: 'INBOUND_ENQUIRY',
    expectedHkd: 168000,
    pic: 'Alex Ng',
    detail: 'Inbound Enquiry',
  },
]

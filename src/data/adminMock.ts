export type AdminRoleId =
  | 'admin'
  | 'management'
  | 'sales'
  | 'accounts'
  | 'operations'
  | 'read_only'

export type PermissionValue = true | false | 'na'

export interface UserAccess {
  canView: boolean
  canEdit: boolean
  canExport: boolean
  canManageUsers: boolean
}

export interface AdminUser {
  id: string
  name: string
  email: string
  jobTitle: string
  roleId: AdminRoleId | null
  status: 'active' | 'invited' | 'disabled'
  lastActive: string | null
  shortId: string
  loginUsername: string
  password: string
  access: UserAccess
}

export interface SystemRole {
  id: AdminRoleId
  name: string
  description: string
}

export interface PermissionRow {
  id: string
  label: string
  tags?: Array<'broad' | 'locked' | 'admin-only'>
  grants: Record<AdminRoleId, PermissionValue>
}

export interface PermissionSection {
  id: string
  title: string
  rows: PermissionRow[]
}

export interface AdminEvent {
  id: string
  name: string
  eventDate: string
  displayLabel: string
  projectsLinked: number
  status: 'Active' | 'Archived'
  updatedAt: string
  updatedBy: string
}

export interface PartnerAccount {
  id: string
  organisation: string
  contactName: string
  email: string
  users: number
  status: 'Active' | 'Invited' | 'Deactivated'
  updatedAt: string
}

export interface DropdownSettingGroup {
  id: string
  name: string
  description: string
  valueCount: number
  updatedAt: string
}

export interface ServiceItem {
  id: string
  code: string
  name: string
  variant: string
  defaultPriceHkd: number
  status: 'Active' | 'Archived'
  updatedAt: string
}

export interface TermsTemplate {
  id: string
  name: string
  code: string
  language: 'Bilingual' | 'Chinese' | 'English'
  clauses: number
  source: string
  chineseReady: boolean
  englishReady: boolean
  needsReview: boolean
  isDefault: boolean
  active: boolean
}

export interface QuotationTemplate {
  id: string
  name: string
  code: string
  version: string
  status: 'Active' | 'Draft' | 'Archived'
  updatedAt: string
  updatedBy: string
}

export interface QefTemplate {
  id: string
  name: string
  sector: string
  phase: string
  sections: number
  status: 'Active' | 'Draft'
  updatedAt: string
}

export interface AuditEntry {
  id: string
  role: string
  action: string
  detail: string
  actor: string
  at: string
}

export const SYSTEM_ROLES: SystemRole[] = [
  {
    id: 'admin',
    name: 'Admin',
    description: 'Full access to all CRM records, settings, users, roles and destructive actions.',
  },
  {
    id: 'management',
    name: 'Management',
    description: 'Read & edit all business records, reassign owners, view all financials and export reports.',
  },
  {
    id: 'sales',
    name: 'Sales',
    description: 'Manage own pipeline, log activities, edit assigned projects and tasks.',
  },
  {
    id: 'accounts',
    name: 'Accounts',
    description: 'Read all records, update quotation/invoice/payment data and export financial reports.',
  },
  {
    id: 'operations',
    name: 'Operations',
    description: 'Deliver won and Onboarding / Live projects and log operational activities.',
  },
  {
    id: 'read_only',
    name: 'Read Only',
    description: 'View CRM records, dashboards and reports without any edit rights.',
  },
]

const all = (v: PermissionValue = true): Record<AdminRoleId, PermissionValue> => ({
  admin: v,
  management: v,
  sales: v,
  accounts: v,
  operations: v,
  read_only: v,
})

const g = (
  admin: PermissionValue,
  management: PermissionValue,
  sales: PermissionValue,
  accounts: PermissionValue,
  operations: PermissionValue,
  readOnly: PermissionValue,
): Record<AdminRoleId, PermissionValue> => ({
  admin,
  management,
  sales,
  accounts,
  operations,
  read_only: readOnly,
})

export const PERMISSION_SECTIONS: PermissionSection[] = [
  {
    id: 'dashboard',
    title: 'DASHBOARD',
    rows: [{ id: 'view_dashboard', label: 'View Dashboard', grants: all(true) }],
  },
  {
    id: 'schools',
    title: 'SCHOOLS',
    rows: [
      { id: 'view_schools', label: 'View Schools', grants: all(true) },
      { id: 'create_schools', label: 'Create Schools', grants: g(true, true, true, false, false, false) },
      { id: 'edit_schools', label: 'Edit Schools', grants: g(true, true, true, false, false, false) },
      {
        id: 'archive_schools',
        label: 'Archive / Restore Schools',
        grants: g(true, true, false, false, false, false),
      },
    ],
  },
  {
    id: 'contacts',
    title: 'CONTACTS',
    rows: [
      { id: 'view_contacts', label: 'View Contacts', grants: all(true) },
      { id: 'create_contacts', label: 'Create Contacts', grants: g(true, true, true, false, false, false) },
      { id: 'edit_contacts', label: 'Edit Contacts', grants: g(true, true, true, false, false, false) },
      {
        id: 'archive_contacts',
        label: 'Archive / Restore Contacts',
        grants: g(true, true, false, false, false, false),
      },
    ],
  },
  {
    id: 'opps',
    title: 'OPPS',
    rows: [
      { id: 'view_projects', label: 'View Projects', grants: all(true) },
      { id: 'create_projects', label: 'Create Projects', grants: g(true, true, true, false, false, false) },
      {
        id: 'edit_assigned_projects',
        label: 'Edit Assigned Projects',
        grants: g(true, true, true, true, true, false),
      },
      {
        id: 'edit_all_projects',
        label: 'Edit All Projects',
        tags: ['broad'],
        grants: g(true, true, false, false, false, false),
      },
      {
        id: 'change_project_stage',
        label: 'Change Project Stage',
        grants: g(true, true, true, false, false, false),
      },
      {
        id: 'reassign_pic',
        label: 'Reassign Primary PIC',
        tags: ['broad'],
        grants: g(true, true, false, false, false, false),
      },
      {
        id: 'archive_projects',
        label: 'Archive / Restore Projects',
        grants: g(true, true, true, false, false, false),
      },
    ],
  },
  {
    id: 'activities',
    title: 'ACTIVITIES',
    rows: [
      { id: 'view_activities', label: 'View Activities', grants: all(true) },
      {
        id: 'log_activities',
        label: 'Log Activities',
        grants: g(true, true, true, true, true, false),
      },
      {
        id: 'edit_own_activities',
        label: 'Edit Own Activities',
        grants: g(true, true, true, true, true, false),
      },
      {
        id: 'edit_all_activities',
        label: 'Edit All Activities',
        grants: g(true, true, false, false, false, false),
      },
      {
        id: 'archive_activities',
        label: 'Archive Activities',
        grants: g(true, true, true, false, false, false),
      },
    ],
  },
  {
    id: 'financial',
    title: 'FINANCIAL',
    rows: [
      {
        id: 'view_expected_revenue',
        label: 'View Expected Revenue',
        grants: g(true, true, true, true, false, true),
      },
      {
        id: 'edit_expected_revenue',
        label: 'Edit Expected Revenue',
        grants: g(true, true, true, false, false, false),
      },
      {
        id: 'view_qef_amounts',
        label: 'View QEF Amounts',
        grants: g(true, true, true, true, false, true),
      },
      {
        id: 'edit_qef_information',
        label: 'Edit QEF Information',
        grants: g(true, true, true, false, false, false),
      },
      {
        id: 'view_commercial_values',
        label: 'View Commercial Values',
        grants: g(true, true, true, true, false, true),
      },
      {
        id: 'edit_quotation_contract',
        label: 'Edit Quotation / Contract Information',
        grants: g(true, true, true, true, false, false),
      },
      {
        id: 'edit_invoice_payment',
        label: 'Edit Invoice / Payment Information',
        grants: g(true, true, true, true, false, false),
      },
      {
        id: 'record_reverse_payments',
        label: 'Record / Reverse Invoice Payments',
        grants: g(true, true, false, true, false, false),
      },
      {
        id: 'manage_cashflow',
        label: 'Manage Cashflow Forecast',
        grants: g(true, true, false, true, false, false),
      },
    ],
  },
  {
    id: 'reports',
    title: 'REPORTS',
    rows: [
      { id: 'view_reports', label: 'View Reports', grants: all(true) },
      {
        id: 'export_general_reports',
        label: 'Export General Reports',
        grants: g(true, true, true, true, false, false),
      },
      {
        id: 'export_financial_reports',
        label: 'Export Financial Reports',
        tags: ['broad'],
        grants: g(true, true, false, true, false, false),
      },
    ],
  },
  {
    id: 'official_quotations',
    title: 'OFFICIAL_QUOTATIONS',
    rows: [
      { id: 'view_oq', label: 'View Official Quotations', grants: all(true) },
      {
        id: 'create_oq',
        label: 'Create Official Quotations',
        grants: g(true, true, true, false, false, false),
      },
      {
        id: 'edit_draft_oq',
        label: 'Edit Draft Quotations',
        grants: g(true, true, true, false, false, false),
      },
      {
        id: 'issue_oq',
        label: 'Issue Quotations',
        grants: g(true, true, false, false, false, false),
      },
    ],
  },
  {
    id: 'admin',
    title: 'ADMIN',
    rows: [
      {
        id: 'manage_users',
        label: 'Manage Users',
        tags: ['locked'],
        grants: g(true, false, false, false, false, false),
      },
      {
        id: 'manage_roles',
        label: 'Manage Roles & Permissions',
        tags: ['locked'],
        grants: g(true, false, false, false, false, false),
      },
      {
        id: 'manage_dropdowns',
        label: 'Manage Dropdown Settings',
        grants: g(true, true, false, false, false, false),
      },
      {
        id: 'view_audit',
        label: 'View Audit History',
        tags: ['locked'],
        grants: g(true, true, false, false, false, false),
      },
      {
        id: 'permanent_delete',
        label: 'Permanently Delete Records',
        tags: ['broad', 'admin-only'],
        grants: g(true, 'na', 'na', 'na', 'na', 'na'),
      },
      {
        id: 'manage_service_items',
        label: 'Manage Service Item Master',
        grants: g(true, true, false, false, false, false),
      },
      {
        id: 'manage_quotation_templates',
        label: 'Manage Quotation Templates',
        grants: g(true, true, false, false, false, false),
      },
    ],
  },
]

export const SEED_ADMIN_USERS: Array<Omit<AdminUser, 'loginUsername' | 'password' | 'access'>> = [
  {
    id: 'u-leo',
    name: 'Leo Ng',
    email: 'leo.ng@zero2.hk',
    jobTitle: 'Managing Director',
    roleId: 'admin',
    status: 'active',
    lastActive: '2026-12-04T10:22:00+08:00',
    shortId: 'd09d4a72',
  },
  {
    id: 'u-matt',
    name: 'Matt Mo',
    email: 'matt.mo@zero2.hk',
    jobTitle: 'Operations Lead',
    roleId: 'admin',
    status: 'active',
    lastActive: '2026-12-05T09:11:00+08:00',
    shortId: 'a1c83ef0',
  },
  {
    id: 'u-elsa',
    name: 'Elsa Lam',
    email: 'elsa@zero2.hk',
    jobTitle: 'CRM Admin',
    roleId: 'admin',
    status: 'active',
    lastActive: '2026-12-05T14:40:00+08:00',
    shortId: 'b7e21c44',
  },
  {
    id: 'u-amy',
    name: 'Amy Chan',
    email: 'amy.chan@zero2.hk',
    jobTitle: 'Sales Manager',
    roleId: 'admin',
    status: 'active',
    lastActive: '2026-12-03T16:05:00+08:00',
    shortId: 'c4f91aa2',
  },
  {
    id: 'u-kevin',
    name: 'Kevin Wong',
    email: 'kevin.wong@zero2.hk',
    jobTitle: 'Finance Controller',
    roleId: 'admin',
    status: 'active',
    lastActive: '2026-12-02T11:30:00+08:00',
    shortId: 'e8d0551b',
  },
  {
    id: 'u-iris',
    name: 'Iris Lau',
    email: 'iris.lau@zero2.hk',
    jobTitle: 'Head of Partnerships',
    roleId: 'management',
    status: 'active',
    lastActive: '2026-12-01T15:18:00+08:00',
    shortId: 'f2a77c09',
  },
  {
    id: 'u-sam',
    name: 'Sam Ho',
    email: 'sam.ho@zero2.hk',
    jobTitle: 'Account Executive',
    roleId: 'sales',
    status: 'active',
    lastActive: '2026-12-04T18:02:00+08:00',
    shortId: '91bb204d',
  },
  {
    id: 'u-jenny',
    name: 'Jenny Li',
    email: 'jenny.li@zero2.hk',
    jobTitle: 'Sales Associate',
    roleId: 'sales',
    status: 'active',
    lastActive: null,
    shortId: '33ae9f18',
  },
  {
    id: 'u-derek',
    name: 'Derek Tam',
    email: 'derek.tam@zero2.hk',
    jobTitle: 'Business Development',
    roleId: 'sales',
    status: 'active',
    lastActive: '2026-11-28T09:45:00+08:00',
    shortId: '77c1d0ee',
  },
  {
    id: 'u-ops1',
    name: 'Chris Yip',
    email: 'chris.yip@zero2.hk',
    jobTitle: 'Delivery Manager',
    roleId: 'operations',
    status: 'active',
    lastActive: '2026-12-05T08:55:00+08:00',
    shortId: '55fa8b32',
  },
  {
    id: 'u-await-1',
    name: 'Bill Leung',
    email: 'billleung@parentingheadline.com',
    jobTitle: '—',
    roleId: null,
    status: 'active',
    lastActive: null,
    shortId: 'aa001122',
  },
  {
    id: 'u-await-2',
    name: 'HK School Expo',
    email: 'hkschoolexpo@parentingheadline.com',
    jobTitle: '—',
    roleId: null,
    status: 'active',
    lastActive: null,
    shortId: 'bb223344',
  },
  {
    id: 'u-await-3',
    name: 'Morgan Lee',
    email: 'morgan.lee@zero2.hk',
    jobTitle: '—',
    roleId: null,
    status: 'active',
    lastActive: null,
    shortId: 'cc445566',
  },
  {
    id: 'u-await-4',
    name: 'Nick Auyong',
    email: 'nickauyong@thewgo.org',
    jobTitle: '—',
    roleId: null,
    status: 'active',
    lastActive: null,
    shortId: 'dd667788',
  },
  {
    id: 'u-await-5',
    name: 'Panther Ang',
    email: 'pantherang214@gmail.com',
    jobTitle: '—',
    roleId: null,
    status: 'active',
    lastActive: null,
    shortId: 'ee889900',
  },
  {
    id: 'u-await-6',
    name: 'School Expo',
    email: 'schoolexpo@parentingheadline.com',
    jobTitle: '—',
    roleId: null,
    status: 'active',
    lastActive: null,
    shortId: 'ff0011aa',
  },
  {
    id: 'u-await-7',
    name: 'UAT Partner A User',
    email: 'partner-a@uat.zero2.hk',
    jobTitle: '—',
    roleId: null,
    status: 'active',
    lastActive: null,
    shortId: '11223344',
  },
]

export const SEED_ADMIN_EVENTS: AdminEvent[] = [
  {
    id: 'ev-1',
    name: '9-JUL-26 Luncheon',
    eventDate: '2026-07-09',
    displayLabel: '9-JUL-26 Luncheon - 07-2026',
    projectsLinked: 2,
    status: 'Active',
    updatedAt: '2026-09-23',
    updatedBy: 'Leo Ng',
  },
  {
    id: 'ev-2',
    name: '12-MAR-26 Luncheon',
    eventDate: '2026-03-12',
    displayLabel: '12-MAR-26 Luncheon - 03-2026',
    projectsLinked: 1,
    status: 'Active',
    updatedAt: '2026-09-23',
    updatedBy: 'Leo Ng',
  },
  {
    id: 'ev-3',
    name: '15-JAN-26 Luncheon',
    eventDate: '2026-01-15',
    displayLabel: '15-JAN-26 Luncheon - 01-2026',
    projectsLinked: 3,
    status: 'Active',
    updatedAt: '2026-09-23',
    updatedBy: 'Leo Ng',
  },
]

export const SEED_PARTNER_ACCOUNTS: PartnerAccount[] = [
  {
    id: 'pa-1',
    organisation: 'Parenting Headline',
    contactName: 'Bill Leung',
    email: 'billleung@parentingheadline.com',
    users: 3,
    status: 'Active',
    updatedAt: '2026-11-18',
  },
  {
    id: 'pa-2',
    organisation: 'The WGO',
    contactName: 'Nick Auyong',
    email: 'nickauyong@thewgo.org',
    users: 1,
    status: 'Invited',
    updatedAt: '2026-11-12',
  },
  {
    id: 'pa-3',
    organisation: 'UAT Partner A',
    contactName: 'UAT Partner A User',
    email: 'partner-a@uat.zero2.hk',
    users: 1,
    status: 'Deactivated',
    updatedAt: '2026-10-02',
  },
]

export const SEED_DROPDOWN_GROUPS: DropdownSettingGroup[] = [
  {
    id: 'dd-stages',
    name: 'Project Stages',
    description: 'Pipeline stages used by projects and stage history.',
    valueCount: 12,
    updatedAt: '2026-09-01',
  },
  {
    id: 'dd-qef',
    name: 'QEF Types',
    description: 'QEF funding classifications used on projects and forecasts.',
    valueCount: 4,
    updatedAt: '2026-08-14',
  },
  {
    id: 'dd-districts',
    name: 'Districts',
    description: 'Hong Kong district values for schools and projects.',
    valueCount: 18,
    updatedAt: '2026-10-20',
  },
  {
    id: 'dd-school-types',
    name: 'School Types',
    description: 'School / client organisation types used in directories.',
    valueCount: 6,
    updatedAt: '2026-08-20',
  },
  {
    id: 'dd-activity-types',
    name: 'Activity Types',
    description: 'Activity and calendar event categories.',
    valueCount: 8,
    updatedAt: '2026-09-12',
  },
  {
    id: 'dd-task-statuses',
    name: 'Task Statuses',
    description: 'Statuses available on Tasks & Calendar work items.',
    valueCount: 4,
    updatedAt: '2026-09-12',
  },
  {
    id: 'dd-task-priorities',
    name: 'Task Priorities',
    description: 'Priority levels for tasks and follow-ups.',
    valueCount: 4,
    updatedAt: '2026-09-12',
  },
  {
    id: 'dd-source',
    name: 'Source Categories',
    description: 'Lead and opportunity source categories including ZERO2 Events.',
    valueCount: 7,
    updatedAt: '2026-11-02',
  },
  {
    id: 'dd-tender-required',
    name: 'Tender Required Options',
    description: 'Whether a formal tender is required for the opportunity.',
    valueCount: 4,
    updatedAt: '2026-10-05',
  },
]

export const SEED_SERVICE_ITEMS: ServiceItem[] = [
  {
    id: 'si-1',
    code: 'LL-CORE-01',
    name: 'Live Local+ Core Module',
    variant: 'Standard',
    defaultPriceHkd: 48000,
    status: 'Active',
    updatedAt: '2026-10-11',
  },
  {
    id: 'si-2',
    code: 'LL-ADD-STEM',
    name: 'STEM Enrichment Pack',
    variant: 'Add-on',
    defaultPriceHkd: 12000,
    status: 'Active',
    updatedAt: '2026-09-28',
  },
  {
    id: 'si-3',
    code: 'LL-TRAIN-01',
    name: 'Teacher Onboarding Workshop',
    variant: 'Training',
    defaultPriceHkd: 8500,
    status: 'Active',
    updatedAt: '2026-08-03',
  },
]

export const SEED_TERMS_TEMPLATES: TermsTemplate[] = [
  {
    id: 'tt-1',
    name: 'ZERO2 Appointed Service Provider 報價條款 (50/25/25)',
    code: 'TERMS-APPOINTED-OQ-V1',
    language: 'Bilingual',
    clauses: 6,
    source: '',
    chineseReady: true,
    englishReady: true,
    needsReview: false,
    isDefault: true,
    active: true,
  },
  {
    id: 'tt-2',
    name: 'ZERO2 Live Local+ 標準報價條款 (QEF 撥款)',
    code: 'TERMS-STD-QEF-2026',
    language: 'Chinese',
    clauses: 5,
    source: 'NU-QU26-00080',
    chineseReady: true,
    englishReady: false,
    needsReview: true,
    isDefault: false,
    active: true,
  },
]

export const SEED_QUOTATION_TEMPLATES: QuotationTemplate[] = [
  {
    id: 'qt-1',
    name: 'Official Quotation PDF — Standard',
    code: 'OQ-PDF-STD',
    version: 'v3.2',
    status: 'Active',
    updatedAt: '2026-11-05',
    updatedBy: 'Leo Ng',
  },
  {
    id: 'qt-2',
    name: 'Official Quotation PDF — QEF',
    code: 'OQ-PDF-QEF',
    version: 'v1.4',
    status: 'Draft',
    updatedAt: '2026-10-22',
    updatedBy: 'Matt Mo',
  },
]

export const SEED_QEF_TEMPLATES: QefTemplate[] = [
  {
    id: 'qef-t-1',
    name: 'Primary School — Phase 1 Plan',
    sector: 'Primary',
    phase: 'Phase 1',
    sections: 8,
    status: 'Active',
    updatedAt: '2026-09-15',
  },
  {
    id: 'qef-t-2',
    name: 'Secondary School — Full Proposal',
    sector: 'Secondary',
    phase: 'Full',
    sections: 12,
    status: 'Active',
    updatedAt: '2026-10-01',
  },
  {
    id: 'qef-t-3',
    name: 'Special School — Pilot Pack',
    sector: 'Special',
    phase: 'Pilot',
    sections: 6,
    status: 'Draft',
    updatedAt: '2026-11-20',
  },
]

export const SEED_AUDIT_HISTORY: AuditEntry[] = [
  {
    id: 'ah-1',
    role: 'operations',
    action: 'user_assignment',
    detail: '1b835020… → —',
    actor: 'Matt Mo',
    at: '11/18/2026, 4:16:00 PM',
  },
  {
    id: 'ah-2',
    role: 'admin',
    action: 'user_assignment',
    detail: '— → 337fd33d…',
    actor: 'Leo Ng',
    at: '11/18/2026, 3:02:11 PM',
  },
  {
    id: 'ah-3',
    role: 'accounts',
    action: 'user_assignment',
    detail: '— → 9c21aa10…',
    actor: 'Leo Ng',
    at: '11/12/2026, 10:44:33 AM',
  },
  {
    id: 'ah-4',
    role: 'sales',
    action: 'user_assignment',
    detail: '44ab9012… → 44ab9012…',
    actor: 'Matt Mo',
    at: '11/10/2026, 2:19:05 PM',
  },
]

export const ROLE_ACCESS_PREVIEW: Record<
  AdminRoleId,
  {
    navigation: string[]
    granted: string[]
    withheld: string[]
    recordScope: string
  }
> = {
  admin: {
    navigation: [
      'Dashboard',
      'Pipeline',
      'Schools',
      'Tasks & Calendar',
      'Quotations & Invoices',
      'Reports',
      'Admin',
    ],
    granted: ['All permissions (implicit admin)'],
    withheld: [],
    recordScope: 'Unrestricted access to all schools, contacts, projects, financials and admin settings.',
  },
  management: {
    navigation: [
      'Dashboard',
      'Pipeline',
      'Schools',
      'Tasks & Calendar',
      'Quotations & Invoices',
      'Reports',
    ],
    granted: [
      'View Dashboard',
      'Edit All Projects',
      'Reassign Primary PIC',
      'Export Financial Reports',
      'Manage Dropdown Settings',
      'View Audit History',
    ],
    withheld: ['Manage Users', 'Manage Roles & Permissions', 'Permanently Delete Records'],
    recordScope: 'All schools, contacts and projects with full edit and reassignment rights.',
  },
  sales: {
    navigation: [
      'Dashboard',
      'Pipeline',
      'Schools',
      'Tasks & Calendar',
      'Quotations & Invoices',
      'Reports',
    ],
    granted: [
      'View Dashboard',
      'View Schools',
      'Create Schools',
      'Edit Schools',
      'View Contacts',
      'Create Contacts',
      'Edit Contacts',
      'View Projects',
      'Create Projects',
      'Edit Assigned Projects',
      'Change Project Stage',
    ],
    withheld: [
      'Archive / Restore Schools',
      'Archive / Restore Contacts',
      'Edit All Projects',
      'Reassign Primary PIC',
      'Edit All Activities',
      'Edit All Tasks',
      'Reassign Tasks',
      'Record / Reverse Invoice Payments',
      'Export Financial Reports',
      'Manage Users',
      'Manage Roles & Permissions',
    ],
    recordScope:
      'All schools & contacts read-only; edit limited to projects & tasks where the user is creator (draft), Primary PIC or collaborator.',
  },
  accounts: {
    navigation: [
      'Dashboard',
      'Pipeline',
      'Schools',
      'Quotations & Invoices',
      'Reports',
    ],
    granted: [
      'View Projects',
      'Edit Assigned Projects',
      'Edit Quotation / Contract Information',
      'Edit Invoice / Payment Information',
      'Record / Reverse Invoice Payments',
      'Export Financial Reports',
    ],
    withheld: ['Create Projects', 'Change Project Stage', 'Manage Users', 'Manage Roles & Permissions'],
    recordScope: 'Read all CRM records; financial edit rights on quotations, invoices and payments.',
  },
  operations: {
    navigation: ['Dashboard', 'Pipeline', 'Schools', 'Tasks & Calendar', 'Reports'],
    granted: ['View Projects', 'Edit Assigned Projects', 'Log Activities', 'Edit Own Activities'],
    withheld: [
      'View Expected Revenue',
      'View Commercial Values',
      'Export Financial Reports',
      'Manage Users',
    ],
    recordScope: 'Delivery-focused access to won / Onboarding / Live projects assigned to the user.',
  },
  read_only: {
    navigation: ['Dashboard', 'Pipeline', 'Schools', 'Reports'],
    granted: ['View Dashboard', 'View Schools', 'View Contacts', 'View Projects', 'View Reports'],
    withheld: ['Create / Edit / Archive actions across all modules'],
    recordScope: 'Read-only visibility across CRM records with no edit rights.',
  },
}

export const ADMIN_STORAGE_KEY = 'admin-data'

export interface AdminStore {
  users: AdminUser[]
  events: AdminEvent[]
  partners: PartnerAccount[]
  dropdowns: DropdownSettingGroup[]
  serviceItems: ServiceItem[]
  termsTemplates: TermsTemplate[]
  quotationTemplates: QuotationTemplate[]
  qefTemplates: QefTemplate[]
  auditHistory: AuditEntry[]
}

export function createSeedAdminStore(): AdminStore {
  return {
    users: structuredClone(SEED_ADMIN_USERS).map((user) => ({
      ...user,
      loginUsername: user.email,
      password: 'Zero2Demo1',
      access: {
        canView: user.roleId !== null,
        canEdit: user.roleId !== null && user.roleId !== 'read_only',
        canExport: user.roleId === 'admin' || user.roleId === 'management' || user.roleId === 'accounts',
        canManageUsers: user.roleId === 'admin',
      },
    })),
    events: structuredClone(SEED_ADMIN_EVENTS),
    partners: structuredClone(SEED_PARTNER_ACCOUNTS),
    dropdowns: structuredClone(SEED_DROPDOWN_GROUPS),
    serviceItems: structuredClone(SEED_SERVICE_ITEMS),
    termsTemplates: structuredClone(SEED_TERMS_TEMPLATES),
    quotationTemplates: structuredClone(SEED_QUOTATION_TEMPLATES),
    qefTemplates: structuredClone(SEED_QEF_TEMPLATES),
    auditHistory: structuredClone(SEED_AUDIT_HISTORY),
  }
}

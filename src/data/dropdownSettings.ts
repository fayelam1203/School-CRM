import { PIPELINE_STAGES } from '../types'

export type DropdownValueStatus = 'Active' | 'Inactive'
export type DropdownValueType = 'System' | 'Custom'

export interface DropdownValue {
  id: string
  label: string
  status: DropdownValueStatus
  /** null means em dash (no usage). */
  usage: number | null
  type: DropdownValueType
}

export interface DropdownCategory {
  id: string
  name: string
  description: string
  warning?: string
  values: DropdownValue[]
}

const stageUsage: Record<string, number | null> = {
  Engaged: 1,
  Interested: 1,
  'Verbally Confirmed': null,
  'Proposal Preparation': 1,
  'Applied QEF': 3,
  'QEF Approved, Awaiting Tender': 2,
  'ZERO2 Submitted Tender': null,
  'ZERO2 Tender Appointed': 1,
  'Commercially Confirmed / Won': 2,
  'Onboarding / Live': null,
  'On Hold': null,
  Lost: null,
}

function systemValues(
  labels: string[],
  usageByLabel?: Record<string, number | null>,
): DropdownValue[] {
  return labels.map((label, index) => ({
    id: `v-${index + 1}`,
    label,
    status: 'Active' as const,
    usage: usageByLabel ? (usageByLabel[label] ?? null) : null,
    type: 'System' as const,
  }))
}

/** Left-nav category order matches Admin Dropdown Settings reference. */
export const DROPDOWN_CATEGORIES: DropdownCategory[] = [
  {
    id: 'project-stages',
    name: 'Project Stages',
    description: 'Pipeline stages used by projects and stage history.',
    warning:
      "Reordering Project Stages affects reporting and stage progression. You'll be asked to confirm.",
    values: systemValues([...PIPELINE_STAGES], stageUsage),
  },
  {
    id: 'qef-types',
    name: 'QEF Types',
    description: 'QEF funding classifications used on projects and forecasts.',
    values: systemValues(['QEF', 'Non-QEF', 'Partial QEF', 'N/A'], {
      QEF: 6,
      'Non-QEF': 4,
      'Partial QEF': 2,
      'N/A': 1,
    }),
  },
  {
    id: 'districts',
    name: 'Districts',
    description: 'Hong Kong district values for schools and projects.',
    values: systemValues(
      [
        'Central & Western',
        'Wan Chai',
        'Eastern',
        'Southern',
        'Yau Tsim Mong',
        'Sham Shui Po',
        'Kowloon City',
        'Wong Tai Sin',
        'Kwun Tong',
        'Tsuen Wan',
        'Tuen Mun',
        'Yuen Long',
        'North',
        'Tai Po',
        'Sha Tin',
        'Sai Kung',
        'Islands',
        'Kwai Tsing',
      ],
      {
        'Sha Tin': 4,
        'Yuen Long': 3,
        'Kwun Tong': 3,
        'Tai Po': 2,
        'Yau Tsim Mong': 2,
        'Central & Western': 2,
        'Wan Chai': 2,
        'Tsuen Wan': 2,
      },
    ),
  },
  {
    id: 'school-types',
    name: 'School Types',
    description: 'School / client organisation types used in directories.',
    values: systemValues(
      ['Primary', 'Secondary', 'Special', 'International', 'Kindergarten', 'Other'],
      {
        Primary: 5,
        Secondary: 7,
        Special: 1,
        International: 2,
        Kindergarten: 1,
        Other: null,
      },
    ),
  },
  {
    id: 'activity-types',
    name: 'Activity Types',
    description: 'Activity and calendar event categories.',
    values: systemValues(
      [
        'Site Visit',
        'Installation',
        'Training',
        'Maintenance',
        'Meeting',
        'Deadline',
        'Support',
        'Other',
      ],
      {
        Meeting: 4,
        'Site Visit': 3,
        Training: 2,
        Deadline: 2,
        Installation: 1,
        Support: 1,
      },
    ),
  },
  {
    id: 'task-statuses',
    name: 'Task Statuses',
    description: 'Statuses available on Tasks & Calendar work items.',
    values: systemValues(['To Do', 'In Progress', 'Blocked', 'Done'], {
      'To Do': 5,
      'In Progress': 3,
      Blocked: 1,
      Done: 8,
    }),
  },
  {
    id: 'task-priorities',
    name: 'Task Priorities',
    description: 'Priority levels for tasks and follow-ups.',
    values: systemValues(['Low', 'Medium', 'High', 'Urgent'], {
      Low: 2,
      Medium: 6,
      High: 4,
      Urgent: 1,
    }),
  },
  {
    id: 'source-categories',
    name: 'Source Categories',
    description: 'Lead and opportunity source categories including ZERO2 Events.',
    values: systemValues(
      [
        'ZERO2 Event',
        'Referral',
        'Website',
        'Cold Outreach',
        'Partner Intro',
        'Existing Client',
        'Other',
      ],
      {
        'ZERO2 Event': 4,
        Referral: 3,
        Website: 2,
        'Partner Intro': 2,
        'Existing Client': 1,
        'Cold Outreach': null,
        Other: null,
      },
    ),
  },
  {
    id: 'tender-required',
    name: 'Tender Required Options',
    description: 'Whether a formal tender is required for the opportunity.',
    values: systemValues(['Yes', 'No', 'TBD', 'Not Applicable'], {
      Yes: 5,
      No: 4,
      TBD: 2,
      'Not Applicable': 1,
    }),
  },
]

export function formatUsage(usage: number | null): string {
  if (usage == null) return '—'
  return usage === 1 ? '1 record' : `${usage} records`
}

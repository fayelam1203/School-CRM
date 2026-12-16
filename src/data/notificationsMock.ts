export type NotificationPriority = 'critical' | 'medium' | 'normal'
export type NotificationCategory = 'risk' | 'system'

export type CrmNotification = {
  id: string
  category: NotificationCategory
  priority: NotificationPriority
  title: string
  detail: string
  whenLabel: string
  read: boolean
}

export const SEED_NOTIFICATIONS: CrmNotification[] = [
  {
    id: 'n-1',
    category: 'risk',
    priority: 'critical',
    title: 'Pipeline reduction · Confirmed Lost',
    detail: 'Chinese International School · CCL Robot Promotion — HK$120,000 removed from Expected Revenue.',
    whenLabel: 'Today 09:42 HKT',
    read: false,
  },
  {
    id: 'n-2',
    category: 'risk',
    priority: 'medium',
    title: 'Overdue invoice reminder',
    detail: 'CUHKEL · NASA CubeSat Workshop invoiced 14-Nov-25 is 32 days overdue.',
    whenLabel: 'Today 08:15 HKT',
    read: false,
  },
  {
    id: 'n-3',
    category: 'risk',
    priority: 'normal',
    title: 'Open risk alert',
    detail: 'St. Teresa Secondary · STEM Day quotation moved to Qualifying with reduced amount.',
    whenLabel: 'Yesterday 17:20 HKT',
    read: false,
  },
  {
    id: 'n-4',
    category: 'system',
    priority: 'normal',
    title: 'QEF submission window',
    detail: 'Kindergarten QEF Phase 1 checklist templates were updated in Admin.',
    whenLabel: '15-Dec-25',
    read: true,
  },
  {
    id: 'n-5',
    category: 'system',
    priority: 'medium',
    title: 'Demo data notice',
    detail: 'Mock CRM mode is active — pipeline totals are for preview only.',
    whenLabel: '12-Dec-25',
    read: true,
  },
]
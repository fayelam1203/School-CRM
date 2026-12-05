import {
  Building2,
  CalendarDays,
  ClipboardList,
  FileStack,
  FileText,
  FolderUp,
  Import,
  KeyRound,
  Layers,
  Package,
  Settings2,
  Upload,
  Users,
} from 'lucide-react'
import { useState, type ComponentType } from 'react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Field, TextInput, TextSelect } from '../components/ui/Field'
import { useAdmin } from '../context/AdminContext'
import { useData } from '../context/DataContext'
import { DEFAULT_APP_SETTINGS } from '../types'

type ManageCard = {
  title: string
  description: string
  to: string
  icon: ComponentType<{ className?: string }>
}

const MANAGE_CARDS: ManageCard[] = [
  {
    title: 'Users',
    description: 'Invite team members and manage their account status.',
    to: '/admin/users',
    icon: Users,
  },
  {
    title: 'Roles & Permissions',
    description: 'Define who can view, edit and export CRM data.',
    to: '/admin/roles',
    icon: KeyRound,
  },
  {
    title: 'Partner Accounts',
    description: 'Create partner organisations and invite or deactivate external partner users.',
    to: '/admin/partner-accounts',
    icon: Building2,
  },
  {
    title: 'ZERO2 Events',
    description: 'Manage events available for Lead Source attribution.',
    to: '/admin/events',
    icon: CalendarDays,
  },
  {
    title: 'Dropdown Settings',
    description: 'Configure stages, QEF types, districts and other list values.',
    to: '/admin/dropdowns',
    icon: Settings2,
  },
  {
    title: 'Import Schools',
    description: 'Bulk-import schools with First Contact Dates from an Excel or CSV file.',
    to: '/admin/import-schools',
    icon: Import,
  },
  {
    title: 'Service Item Quantity Import 服務項目數量匯入',
    description:
      'Download a wide-matrix quantity template for selected Projects, then upload it with preview, audit trail and rollback.',
    to: '/admin/service-item-quantity-import',
    icon: FolderUp,
  },
  {
    title: 'Batch Project Upload 批量匯入項目',
    description: 'Bulk-import Projects from an Excel or CSV file with full validation and preview.',
    to: '/admin/batch-project-upload',
    icon: Upload,
  },
  {
    title: 'Service Items',
    description: 'Maintain the Live Local+ service item master, variants and default prices.',
    to: '/admin/service-items',
    icon: Package,
  },
  {
    title: 'Terms Templates',
    description: 'Reusable payment terms and clauses for official quotations.',
    to: '/admin/terms-templates',
    icon: ClipboardList,
  },
  {
    title: 'Quotation Templates 報價單範本',
    description: 'Controlled visual template builder for the Official Quotation PDF.',
    to: '/admin/quotation-templates',
    icon: FileText,
  },
  {
    title: 'QEF Templates',
    description: 'Structured QEF plan templates by school sector and phase.',
    to: '/admin/qef-templates',
    icon: FileStack,
  },
]

export function Admin() {
  const {
    resetToSeed,
    clearMockData,
    updateSettings,
    settings,
    projects,
    clients,
    quotations,
    invoices,
    calendarEvents,
  } = useData()
  const { resetAdminSeed, users, events, partners } = useAdmin()

  const [savedFlash, setSavedFlash] = useState(false)

  const draftCount = projects.filter((p) => p.isDraft).length
  const liveCount = projects.length - draftCount

  const persistSettings = () => {
    setSavedFlash(true)
    window.setTimeout(() => setSavedFlash(false), 1600)
  }

  return (
    <AppShell title="Admin" description="Configuration and access control." actions={<span />}>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {MANAGE_CARDS.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.to} className="flex flex-col">
              <CardBody className="flex flex-1 flex-col gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-slate-900">{card.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{card.description}</p>
                </div>
                <Button asChild size="sm" className="w-fit">
                  <Link to={card.to}>Manage</Link>
                </Button>
              </CardBody>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Mock data store"
            description="localStorage keys zero2-crm:app-data + zero2-crm:admin-data"
          />
          <CardBody className="space-y-4">
            <ul className="grid grid-cols-2 gap-2 text-sm text-slate-600">
              <li>Clients: {clients.length}</li>
              <li>
                Projects: {projects.length}{' '}
                <span className="text-slate-400">
                  ({liveCount} live / {draftCount} draft)
                </span>
              </li>
              <li>Quotations: {quotations.length}</li>
              <li>Invoices: {invoices.length}</li>
              <li>Calendar events: {calendarEvents.length}</li>
              <li>Admin users: {users.length}</li>
              <li>ZERO2 events: {events.length}</li>
              <li>Partner accounts: {partners.length}</li>
            </ul>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  if (window.confirm('Reset all CRM data to the seed mock dataset?')) {
                    resetToSeed()
                    resetAdminSeed()
                  }
                }}
              >
                Reset to seed data
              </Button>
              <Button
                variant="outline"
                className="text-rose-700"
                onClick={() => {
                  if (
                    window.confirm(
                      'Clear all mock CRM data (empty store)? You can restore with Reset to seed.',
                    )
                  ) {
                    clearMockData()
                  }
                }}
              >
                Clear all mock data
              </Button>
            </div>
            <p className="text-xs text-slate-500">
              Reset reloads the curated demo dataset (including Admin users/roles). Clear empties CRM
              entities while keeping default settings/assumptions.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="System settings"
            description="Persisted with app data in localStorage"
            action={savedFlash ? <Badge tone="green">Saved</Badge> : null}
          />
          <CardBody className="space-y-3">
            <Field label="Company / workspace name">
              <TextInput
                value={settings.companyName}
                onChange={(e) => {
                  updateSettings({ companyName: e.target.value })
                  persistSettings()
                }}
              />
            </Field>
            <Field label="Fiscal year start month">
              <TextSelect
                value={settings.fiscalYearStartMonth}
                onChange={(e) => {
                  updateSettings({ fiscalYearStartMonth: Number(e.target.value) || 4 })
                  persistSettings()
                }}
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {new Date(2026, m - 1, 1).toLocaleString('en-HK', { month: 'long' })}
                  </option>
                ))}
              </TextSelect>
            </Field>
            <Field label="Default cashflow horizon (months)">
              <TextInput
                type="number"
                min={3}
                max={36}
                value={settings.defaultHorizonMonths}
                onChange={(e) => {
                  updateSettings({
                    defaultHorizonMonths: Math.min(
                      36,
                      Math.max(3, Number(e.target.value) || 12),
                    ),
                  })
                  persistSettings()
                }}
              />
            </Field>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                updateSettings({ ...DEFAULT_APP_SETTINGS })
                persistSettings()
              }}
            >
              Restore default settings
            </Button>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Feature toggles"
            description="Mock-mode behaviour switches for demos and internal ops"
          />
          <CardBody className="grid gap-3 sm:grid-cols-3">
            {(
              [
                {
                  key: 'showDemoBanners' as const,
                  label: 'Show demo banners',
                  hint: 'Surface mock-data reminders in the shell footer area.',
                },
                {
                  key: 'autoMarkOverdueInvoices' as const,
                  label: 'Auto-mark overdue invoices',
                  hint: 'Derive Overdue from due dates in the Invoices module.',
                },
                {
                  key: 'compactTables' as const,
                  label: 'Compact tables',
                  hint: 'Preference flag for denser list layouts (stored for future UI).',
                },
              ] as const
            ).map((toggle) => {
              const on = settings[toggle.key]
              return (
                <button
                  key={toggle.key}
                  type="button"
                  onClick={() => {
                    updateSettings({ [toggle.key]: !on })
                    persistSettings()
                  }}
                  className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                    on
                      ? 'border-blue-300 bg-blue-50/60'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">{toggle.label}</p>
                    <Badge tone={on ? 'green' : 'slate'}>{on ? 'On' : 'Off'}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{toggle.hint}</p>
                </button>
              )
            })}
          </CardBody>
        </Card>

        <Card className="lg:col-span-2 border-dashed">
          <CardBody className="flex items-center gap-3 text-sm text-slate-500">
            <Layers className="h-5 w-5 text-slate-400" />
            Admin Manage cards above open dedicated configuration screens. Seed and settings stay on
            this hub for demo reset workflows.
          </CardBody>
        </Card>
      </div>
    </AppShell>
  )
}

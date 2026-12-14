import {
  Banknote,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Cpu,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LineChart,
  Receipt,
  Settings,
  Sparkles,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../utils/cn'

export interface NavItem {
  label: string
  to: string
  icon: typeof LayoutDashboard
}

export interface NavGroup {
  title: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', to: '/', icon: LayoutDashboard }],
  },
  {
    title: 'Sales & Projects',
    items: [
      { label: 'Pipeline', to: '/pipeline', icon: FolderKanban },
      { label: 'Draft Projects', to: '/draft-projects', icon: ClipboardList },
      { label: 'Quotations', to: '/quotations', icon: FileText },
      { label: 'Official Quotations', to: '/official-quotations', icon: Receipt },
      { label: 'Invoices', to: '/invoices', icon: Banknote },
      { label: 'Cashflow Forecast', to: '/cashflow-forecast', icon: LineChart },
      { label: 'QEF Cashflow Forecast', to: '/qef-cashflow-forecast', icon: Sparkles },
    ],
  },
  {
    title: 'Schools & Delivery',
    items: [
      { label: 'Clients', to: '/clients', icon: Building2 },
      { label: 'Operation Calendar', to: '/calendar-operation', icon: CalendarDays },
      { label: 'Tech Calendar', to: '/calendar-tech', icon: Cpu },
    ],
  },
  {
    title: 'Management',
    items: [{ label: 'Reports', to: '/reports', icon: LineChart }],
  },
  {
    title: 'Administration',
    items: [{ label: 'Admin', to: '/admin', icon: Settings }],
  },
]

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const { currentUser } = useAuth()
  const groups = NAV_GROUPS.filter(
    (group) => group.title !== 'Administration' || Boolean(currentUser?.access?.canManageUsers),
  )

  return (
    <aside
      className={cn(
        'flex h-full shrink-0 flex-col bg-slate-900 text-slate-300 transition-[width] duration-200',
        collapsed ? 'w-[72px]' : 'w-64',
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-white/10 px-3">
        <div className={cn('flex items-center gap-2 overflow-hidden', collapsed && 'justify-center w-full')}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-600 text-sm font-bold text-white">
            Z2
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">ZERO2 CRM</p>
              <p className="truncate text-[10px] text-slate-400">School Operations</p>
            </div>
          ) : null}
        </div>
        {!collapsed ? (
          <button
            type="button"
            onClick={onToggle}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {collapsed ? (
        <div className="flex justify-center border-b border-white/10 py-2">
          <button
            type="button"
            onClick={onToggle}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Expand sidebar"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {groups.map((group) => (
          <div key={group.title} className="mb-4">
            {!collapsed ? (
              <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {group.title}
              </p>
            ) : null}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors',
                          collapsed && 'justify-center px-0',
                          isActive
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white',
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed ? <span className="truncate">{item.label}</span> : null}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {!collapsed ? (
        <div className="border-t border-white/10 p-3 text-[11px] text-slate-500">
          Internal · Mock data mode
        </div>
      ) : null}
    </aside>
  )
}

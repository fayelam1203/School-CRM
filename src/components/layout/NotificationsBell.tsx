import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { AlertTriangle, Bell, Shield } from 'lucide-react'
import { useMemo, useState } from 'react'
import { type CrmNotification, type NotificationCategory } from '../../data/notificationsMock'
import { useNotifications } from '../../hooks/useNotifications'
import { cn } from '../../utils/cn'

type FilterTab = 'all' | NotificationCategory

const priorityStyles = {
  critical: 'bg-rose-600 text-white',
  medium: 'bg-amber-500 text-white',
  normal: 'bg-slate-200 text-slate-700',
} as const

function PriorityBadge({ priority }: { priority: CrmNotification['priority'] }) {
  const label = priority === 'critical' ? 'Critical' : priority === 'medium' ? 'Medium' : 'Normal'
  return (
    <span
      className={cn(
        'inline-flex shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
        priorityStyles[priority],
      )}
    >
      {label}
    </span>
  )
}

function NotificationRow({
  item,
  onMarkRead,
}: {
  item: CrmNotification
  onMarkRead: (id: string) => void
}) {
  return (
    <DropdownMenu.Item
      className={cn(
        'group cursor-pointer rounded-lg border border-transparent px-3 py-2.5 outline-none transition-colors',
        'focus:bg-slate-50 data-highlighted:bg-slate-50',
        item.read ? 'opacity-75' : 'bg-blue-50/40',
      )}
      onSelect={(event) => {
        event.preventDefault()
        if (!item.read) onMarkRead(item.id)
      }}
    >
      <div className="flex items-start gap-2">
        {!item.read ? (
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" aria-hidden />
        ) : (
          <span className="mt-1.5 h-2 w-2 shrink-0" aria-hidden />
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-slate-900">{item.title}</p>
            <PriorityBadge priority={item.priority} />
          </div>
          <p className="text-xs leading-relaxed text-slate-600">{item.detail}</p>
          <p className="text-[11px] text-slate-400">{item.whenLabel}</p>
        </div>
      </div>
    </DropdownMenu.Item>
  )
}

export function NotificationsBell() {
  const { items, unreadCount, markRead, markAllRead } = useNotifications()
  const [filter, setFilter] = useState<FilterTab>('all')
  const [open, setOpen] = useState(false)

  const filtered = useMemo(() => {
    if (filter === 'all') return items
    return items.filter((item) => item.category === filter)
  }, [filter, items])

  const riskUnread = items.filter((n) => n.category === 'risk' && !n.read).length

  const pills: Array<{ id: FilterTab; label: string; icon?: 'risk' | 'system'; count?: number }> = [
    { id: 'all', label: 'All' },
    { id: 'risk', label: 'Risk alerts', icon: 'risk', count: riskUnread || undefined },
    { id: 'system', label: 'System', icon: 'system' },
  ]

  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen}>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="relative rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900"
          aria-label="Notifications"
          aria-expanded={open}
          aria-haspopup="dialog"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 ? (
            <span
              className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white"
              aria-hidden
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          ) : null}
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="z-50 w-[min(100vw-1rem,28rem)] rounded-xl border border-slate-200 bg-white p-0 shadow-xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out"
          sideOffset={8}
          align="end"
          collisionPadding={12}
          role="dialog"
          aria-label="Notifications"
          onCloseAutoFocus={(event) => event.preventDefault()}
        >
          <div className="border-b border-slate-100 px-4 py-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
                <p className="text-xs text-slate-500">Risk alerts and system messages (demo).</p>
              </div>
              {unreadCount > 0 ? (
                <button
                  type="button"
                  className="shrink-0 text-xs font-medium text-blue-600 hover:text-blue-800"
                  onClick={() => markAllRead()}
                >
                  Mark all read
                </button>
              ) : null}
            </div>
            <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Notification filters">
              {pills.map((pill) => {
                const active = filter === pill.id
                return (
                  <button
                    key={pill.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors',
                      active
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                    )}
                    onClick={() => setFilter(pill.id)}
                  >
                    {pill.icon === 'risk' ? <Shield className="h-3.5 w-3.5" /> : null}
                    {pill.icon === 'system' ? <AlertTriangle className="h-3.5 w-3.5" /> : null}
                    {pill.label}
                    {pill.count ? (
                      <span
                        className={cn(
                          'rounded-full px-1.5 py-px text-[10px] font-semibold',
                          active ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-700',
                        )}
                      >
                        {pill.count}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="max-h-[min(24rem,60vh)] overflow-y-auto p-2">
            {filtered.length ? (
              <ul className="space-y-1">
                {filtered.map((item) => (
                  <li key={item.id}>
                    <NotificationRow item={item} onMarkRead={markRead} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-3 py-8 text-center text-sm text-slate-500">No notifications in this view.</p>
            )}
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
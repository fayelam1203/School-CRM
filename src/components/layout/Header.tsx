import { Bell, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../ui/Button'

export function Header({
  title,
  description,
  actions,
  onNewProject,
  newProjectDisabled,
}: {
  title: string
  description?: string
  actions?: ReactNode
  onNewProject?: () => void
  newProjectDisabled?: boolean
}) {
  const { session, signOut } = useAuth()
  const navigate = useNavigate()

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-6">
      <div className="min-w-0">
        <h1 className="truncate text-lg font-semibold text-slate-900">{title}</h1>
        {description ? (
          <p className="truncate text-xs text-slate-500">{description}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {session ? (
          <div className="flex items-center gap-2">
            <span className="max-w-[180px] truncate text-xs text-slate-500">{session.email}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                signOut()
                navigate('/login', { replace: true })
              }}
            >
              Sign out
            </Button>
          </div>
        ) : null}
        <button
          type="button"
          className="relative rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blue-600" />
        </button>
        {actions ?? (
          <Button
            size="sm"
            type="button"
            onClick={onNewProject}
            disabled={!onNewProject || newProjectDisabled}
          >
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        )}
      </div>
    </header>
  )
}

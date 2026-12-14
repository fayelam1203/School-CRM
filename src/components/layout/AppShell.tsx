import { useState, type ReactNode } from 'react'
import { useNewProject } from '../../context/NewProjectContext'
import { loadFromStorage, saveToStorage } from '../../utils/storage'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

export function AppShell({
  title,
  description,
  actions,
  children,
}: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}) {
  const { openNewProject, canCreate } = useNewProject()
  const [collapsed, setCollapsed] = useState(() =>
    loadFromStorage('sidebar-collapsed', false),
  )

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev
      saveToStorage('sidebar-collapsed', next)
      return next
    })
  }

  return (
    <div className="flex h-full min-h-0 bg-slate-100">
      <Sidebar collapsed={collapsed} onToggle={toggle} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={title}
          description={description}
          actions={actions}
          onNewProject={openNewProject}
          newProjectDisabled={!canCreate}
        />
        <main className="min-h-0 flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  )
}

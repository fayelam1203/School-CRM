import { createContext, useContext, useState, type ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import { useNewProject } from '../../context/NewProjectContext'
import { loadFromStorage, saveToStorage } from '../../utils/storage'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

const AppShellLayoutContext = createContext(false)

function useSidebarCollapsed() {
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

  return { collapsed, toggle }
}

export function AppShellLayout() {
  const { collapsed, toggle } = useSidebarCollapsed()

  return (
    <AppShellLayoutContext.Provider value={true}>
      <div className="flex h-full min-h-0 bg-slate-100">
        <Sidebar collapsed={collapsed} onToggle={toggle} />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <Outlet />
        </div>
      </div>
    </AppShellLayoutContext.Provider>
  )
}

function AppShellPage({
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

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
      <Header
        title={title}
        description={description}
        actions={actions}
        onNewProject={openNewProject}
        newProjectDisabled={!canCreate}
      />
      <main className="min-h-0 flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  )
}

function AppShellStandalone(props: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}) {
  const { collapsed, toggle } = useSidebarCollapsed()

  return (
    <div className="flex h-full min-h-0 bg-slate-100">
      <Sidebar collapsed={collapsed} onToggle={toggle} />
      <AppShellPage {...props} />
    </div>
  )
}

export function AppShell(props: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}) {
  const inLayout = useContext(AppShellLayoutContext)
  if (inLayout) {
    return <AppShellPage {...props} />
  }
  return <AppShellStandalone {...props} />
}

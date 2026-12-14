import { createContext, useContext } from 'react'

export const NewProjectContext = createContext<{
  openNewProject: () => void
  canCreate: boolean
} | null>(null)

export function useNewProject() {
  const ctx = useContext(NewProjectContext)
  if (!ctx) {
    throw new Error('useNewProject must be used within NewProjectProvider')
  }
  return ctx
}

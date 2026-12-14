import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { ProjectSlideOver } from '../components/projects/ProjectSlideOver'
import type { Project } from '../types'
import { emptyProjectDraft } from '../utils/projectDraft'
import { useData } from './DataContext'
import { NewProjectContext } from './NewProjectContext'

export function NewProjectProvider({ children }: { children: ReactNode }) {
  const { clients, createProject } = useData()
  const [createDraft, setCreateDraft] = useState<Project | null>(null)

  const openNewProject = useCallback(() => {
    setCreateDraft(emptyProjectDraft(clients, false))
  }, [clients])

  const closeCreate = (open: boolean) => {
    if (!open) setCreateDraft(null)
  }

  const saveNewProject = () => {
    if (!createDraft || !createDraft.name.trim()) return
    createProject({
      name: createDraft.name,
      clientId: createDraft.clientId,
      district: createDraft.district,
      primaryPic: createDraft.primaryPic,
      currentStage: createDraft.currentStage,
      expectedRevenueHkd: createDraft.expectedRevenueHkd,
      qefType: createDraft.qefType,
      qefAmount: createDraft.qefAmount,
      leadSource: createDraft.leadSource,
      leadDate: createDraft.leadDate,
      firstContactDate: createDraft.firstContactDate,
      followUpDeadline: createDraft.followUpDeadline,
      tenderMilestones: createDraft.tenderMilestones,
      isDraft: createDraft.isDraft,
    })
    setCreateDraft(null)
  }

  const value = useMemo(
    () => ({ openNewProject, canCreate: clients.length > 0 }),
    [openNewProject, clients.length],
  )

  return (
    <NewProjectContext.Provider value={value}>
      {children}
      <ProjectSlideOver
        draft={createDraft}
        setDraft={setCreateDraft}
        clients={clients}
        open={Boolean(createDraft)}
        onOpenChange={closeCreate}
        onSave={saveNewProject}
        title="New Project"
        description="Create a project — saved deals appear on the live Pipeline"
      />
    </NewProjectContext.Provider>
  )
}

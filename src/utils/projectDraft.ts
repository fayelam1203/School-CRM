import type { Project } from '../types'

export function emptyProjectDraft(
  clients: { id: string; district: string }[],
  isDraft: boolean,
): Project {
  const client = clients[0]
  const today = new Date().toISOString().slice(0, 10)
  return {
    id: 'new',
    name: '',
    clientId: client?.id ?? '',
    district: client?.district ?? '',
    primaryPic: '',
    currentStage: 'Engaged',
    expectedRevenueHkd: 0,
    qefType: 'N/A',
    qefAmount: 0,
    leadSource: '',
    leadDate: today,
    firstContactDate: today,
    followUpDeadline: today,
    tenderMilestones: '',
    isDraft,
  }
}

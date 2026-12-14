import type { ReactNode } from 'react'
import { Field, TextInput, TextSelect, TextTextarea } from '../ui/Field'
import { Button } from '../ui/Button'
import { SlideOver } from '../ui/SlideOver'
import {
  PIPELINE_STAGES,
  type Client,
  type PipelineStage,
  type Project,
  type QefType,
} from '../../types'

const QEF_TYPES: QefType[] = ['QEF', 'Non-QEF', 'Partial QEF', 'N/A']

export function ProjectSlideOver({
  draft,
  setDraft,
  clients,
  open,
  onOpenChange,
  onSave,
  footerExtra,
  title,
  description = 'Edit project fields — changes persist to local mock storage',
  stageOptions = PIPELINE_STAGES as readonly PipelineStage[],
}: {
  draft: Project | null
  setDraft: (next: Project | null) => void
  clients: Client[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: () => void
  footerExtra?: ReactNode
  title?: string
  description?: string
  stageOptions?: readonly PipelineStage[]
}) {
  const clientLabel = (clientId: string) => {
    const c = clients.find((x) => x.id === clientId)
    if (!c) return clientId
    return c.chineseName ? `${c.englishName} (${c.chineseName})` : c.englishName
  }

  return (
    <SlideOver
      open={open}
      onOpenChange={onOpenChange}
      title={title || draft?.name || 'Project detail'}
      description={description}
      wide
      footer={
        <>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {footerExtra}
          <Button size="sm" onClick={onSave}>
            Save project
          </Button>
        </>
      }
    >
      {draft ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Project name" className="sm:col-span-2">
            <TextInput
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </Field>
          <Field label="School / client" className="sm:col-span-2">
            <TextSelect
              value={draft.clientId}
              onChange={(e) => {
                const client = clients.find((c) => c.id === e.target.value)
                setDraft({
                  ...draft,
                  clientId: e.target.value,
                  district: client?.district || draft.district,
                })
              }}
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {clientLabel(c.id)}
                </option>
              ))}
            </TextSelect>
          </Field>
          <Field label="District">
            <TextInput
              value={draft.district}
              onChange={(e) => setDraft({ ...draft, district: e.target.value })}
            />
          </Field>
          <Field label="Primary PIC">
            <TextInput
              value={draft.primaryPic}
              onChange={(e) => setDraft({ ...draft, primaryPic: e.target.value })}
            />
          </Field>
          <Field label="Current stage" className="sm:col-span-2">
            <TextSelect
              value={draft.currentStage}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  currentStage: e.target.value as PipelineStage,
                })
              }
            >
              {stageOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </TextSelect>
          </Field>
          <Field label="Expected revenue (HKD)">
            <TextInput
              type="number"
              min={0}
              value={draft.expectedRevenueHkd}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  expectedRevenueHkd: Number(e.target.value) || 0,
                })
              }
            />
          </Field>
          <Field label="Lead source">
            <TextInput
              value={draft.leadSource}
              onChange={(e) => setDraft({ ...draft, leadSource: e.target.value })}
            />
          </Field>
          <Field label="QEF type">
            <TextSelect
              value={draft.qefType}
              onChange={(e) =>
                setDraft({ ...draft, qefType: e.target.value as QefType })
              }
            >
              {QEF_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </TextSelect>
          </Field>
          <Field label="QEF amount (HKD)">
            <TextInput
              type="number"
              min={0}
              value={draft.qefAmount}
              onChange={(e) =>
                setDraft({ ...draft, qefAmount: Number(e.target.value) || 0 })
              }
            />
          </Field>
          <Field label="Lead date">
            <TextInput
              type="date"
              value={draft.leadDate}
              onChange={(e) => setDraft({ ...draft, leadDate: e.target.value })}
            />
          </Field>
          <Field label="First contact date">
            <TextInput
              type="date"
              value={draft.firstContactDate}
              onChange={(e) =>
                setDraft({ ...draft, firstContactDate: e.target.value })
              }
            />
          </Field>
          <Field label="Follow-up deadline" className="sm:col-span-2">
            <TextInput
              type="date"
              value={draft.followUpDeadline}
              onChange={(e) =>
                setDraft({ ...draft, followUpDeadline: e.target.value })
              }
            />
          </Field>
          <Field label="Tender milestones" className="sm:col-span-2">
            <TextTextarea
              value={draft.tenderMilestones ?? ''}
              onChange={(e) =>
                setDraft({ ...draft, tenderMilestones: e.target.value })
              }
              placeholder="Key tender / QEF milestones"
            />
          </Field>
          <Field label="Draft status" className="sm:col-span-2">
            <TextSelect
              value={draft.isDraft ? 'draft' : 'live'}
              onChange={(e) =>
                setDraft({ ...draft, isDraft: e.target.value === 'draft' })
              }
            >
              <option value="draft">Draft (not in live pipeline)</option>
              <option value="live">Live pipeline</option>
            </TextSelect>
          </Field>
        </div>
      ) : null}
    </SlideOver>
  )
}

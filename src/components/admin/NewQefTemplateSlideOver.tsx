import { useMemo, useState } from 'react'
import type { QefTemplate } from '../../data/adminMock'
import { QEF_PHASE_OPTIONS, QEF_SECTOR_OPTIONS } from '../../data/qefTemplateSeed'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Field, TextInput, TextSelect, TextTextarea } from '../ui/Field'
import { SlideOver } from '../ui/SlideOver'
import { ToggleSwitch } from './ToggleSwitch'

export interface QefTemplateDraft {
  code: string
  nameZh: string
  nameEn: string
  sectorKey: string
  phaseKey: string
  grantTargetHkd: string
  programmeNameZh: string
  defaultPeriod: string
  officialNote: string
  sourceReference: string
  active: boolean
  needsReview: boolean
  reviewNotes: string
}

export function createQefTemplateDraft(): QefTemplateDraft {
  return {
    code: 'QEF-KG-P1',
    nameZh: '',
    nameEn: '',
    sectorKey: 'kindergarten',
    phaseKey: 'phase1',
    grantTargetHkd: '',
    programmeNameZh: '',
    defaultPeriod: '',
    officialNote: '',
    sourceReference: '',
    active: true,
    needsReview: true,
    reviewNotes: '',
  }
}

export function NewQefTemplateSlideOver({
  open,
  onOpenChange,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (template: QefTemplate) => void
}) {
  const [draft, setDraft] = useState<QefTemplateDraft>(createQefTemplateDraft)
  const [tab, setTab] = useState<'details' | 'plan' | 'budget' | 'evaluation' | 'history' | 'json'>(
    'details',
  )

  const sectorLabel = useMemo(
    () => QEF_SECTOR_OPTIONS.find((o) => o.value === draft.sectorKey)?.label ?? draft.sectorKey,
    [draft.sectorKey],
  )
  const phaseLabel = useMemo(
    () => QEF_PHASE_OPTIONS.find((o) => o.value === draft.phaseKey)?.label ?? draft.phaseKey,
    [draft.phaseKey],
  )

  const reset = () => {
    setDraft(createQefTemplateDraft())
    setTab('details')
  }

  const handleSave = () => {
    const grant = draft.grantTargetHkd.trim()
      ? Number(draft.grantTargetHkd.replace(/,/g, ''))
      : null
    onSave({
      id: `qef-t-${Date.now()}`,
      code: draft.code.trim() || `QEF-${Date.now()}`,
      nameZh: draft.nameZh.trim() || '未命名 QEF 模板',
      nameEn: draft.nameEn.trim() || 'Untitled QEF template',
      sectorKey: draft.sectorKey,
      sectorLabel,
      phaseKey: draft.phaseKey,
      phaseLabel,
      grantTargetHkd: Number.isFinite(grant) ? grant : null,
      programmeNameZh: draft.programmeNameZh,
      defaultPeriod: draft.defaultPeriod,
      officialNote: draft.officialNote,
      sourceReference: draft.sourceReference,
      needsReview: draft.needsReview,
      reviewNotes: draft.reviewNotes,
      sections: 0,
      status: draft.active ? 'Active' : 'Draft',
      updatedAt: new Date().toISOString().slice(0, 10),
    })
    onOpenChange(false)
    reset()
  }

  return (
    <SlideOver
      open={open}
      onOpenChange={(next) => {
        if (!next) reset()
        onOpenChange(next)
      }}
      title="New QEF template"
      description="Structured QEF plan content reused when preparing a school's application."
      wide
      footer={
        <>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave}>
            Save template
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="slate">{sectorLabel}</Badge>
          <Badge tone="slate">{phaseLabel}</Badge>
          {draft.active ? <Badge tone="blue">Active</Badge> : <Badge tone="slate">Draft</Badge>}
          {draft.needsReview ? <Badge tone="amber">Needs review</Badge> : null}
        </div>
        <QefTemplateTabs
          tab={tab}
          setTab={setTab}
          tabs={[
            ['details', 'Details'],
            ['plan', 'Plan content'],
            ['budget', 'Budget'],
            ['evaluation', 'Evaluation'],
            ['history', 'History'],
            ['json', 'Advanced (JSON)'],
          ]}
        />
        {tab === 'details' ? (
          <div className="space-y-4">
            <Field label="Code">
              <TextInput
                value={draft.code}
                onChange={(e) => setDraft((prev) => ({ ...prev, code: e.target.value }))}
              />
            </Field>
            <Field label="Name (Chinese)">
              <TextInput
                value={draft.nameZh}
                onChange={(e) => setDraft((prev) => ({ ...prev, nameZh: e.target.value }))}
              />
            </Field>
            <Field label="Name (English)">
              <TextInput
                value={draft.nameEn}
                onChange={(e) => setDraft((prev) => ({ ...prev, nameEn: e.target.value }))}
              />
            </Field>
            <Field label="School sector">
              <TextSelect
                value={draft.sectorKey}
                onChange={(e) => setDraft((prev) => ({ ...prev, sectorKey: e.target.value }))}
              >
                {QEF_SECTOR_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </TextSelect>
            </Field>
            <Field label="Phase">
              <TextSelect
                value={draft.phaseKey}
                onChange={(e) => setDraft((prev) => ({ ...prev, phaseKey: e.target.value }))}
              >
                {QEF_PHASE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </TextSelect>
            </Field>
            <Field label="Total grant target (HKD)">
              <TextInput
                inputMode="decimal"
                value={draft.grantTargetHkd}
                onChange={(e) => setDraft((prev) => ({ ...prev, grantTargetHkd: e.target.value }))}
              />
            </Field>
            <Field label="Programme name (Chinese)">
              <TextInput
                value={draft.programmeNameZh}
                onChange={(e) => setDraft((prev) => ({ ...prev, programmeNameZh: e.target.value }))}
              />
            </Field>
            <Field label="Default period">
              <TextInput
                value={draft.defaultPeriod}
                onChange={(e) => setDraft((prev) => ({ ...prev, defaultPeriod: e.target.value }))}
              />
            </Field>
            <Field label="Official note / applicability">
              <TextTextarea
                value={draft.officialNote}
                onChange={(e) => setDraft((prev) => ({ ...prev, officialNote: e.target.value }))}
              />
            </Field>
            <Field label="Source reference">
              <TextInput
                value={draft.sourceReference}
                onChange={(e) => setDraft((prev) => ({ ...prev, sourceReference: e.target.value }))}
              />
            </Field>
            <ToggleSwitch
              label="Active"
              checked={draft.active}
              onCheckedChange={(active) => setDraft((prev) => ({ ...prev, active }))}
            />
            <ToggleSwitch
              label="Needs review"
              checked={draft.needsReview}
              onCheckedChange={(needsReview) => setDraft((prev) => ({ ...prev, needsReview }))}
            />
            <Field label="Review notes">
              <TextTextarea
                value={draft.reviewNotes}
                onChange={(e) => setDraft((prev) => ({ ...prev, reviewNotes: e.target.value }))}
              />
            </Field>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            {tab === 'plan'
              ? 'Plan content sections can be added after the template is saved.'
              : 'This tab opens after the template exists in the library.'}
          </p>
        )}
      </div>
    </SlideOver>
  )
}

function QefTemplateTabs<T extends string>({
  tab,
  setTab,
  tabs,
}: {
  tab: T
  setTab: (id: T) => void
  tabs: Array<[T, string]>
}) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 border-b border-slate-200">
      {tabs.map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => setTab(id)}
          className={`-mb-px border-b-2 px-0.5 pb-2 text-sm font-medium ${
            tab === id
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
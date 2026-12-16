import { useState } from 'react'
import type { TermsTemplate } from '../../data/adminMock'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Field, TextInput, TextSelect, TextTextarea } from '../ui/Field'
import { SlideOver } from '../ui/SlideOver'
import { ToggleSwitch } from './ToggleSwitch'

export interface TermsTemplateDraft {
  code: string
  name: string
  source: string
  language: TermsTemplate['language']
  paymentTermsZh: string
  paymentTermsEn: string
  active: boolean
  isDefault: boolean
  needsReview: boolean
  reviewNotes: string
}

export function createTermsTemplateDraft(): TermsTemplateDraft {
  return {
    code: 'TERMS-STD-QEF-2026',
    name: '',
    source: 'NU-QU26-00080',
    language: 'Chinese',
    paymentTermsZh: '',
    paymentTermsEn: '',
    active: true,
    isDefault: false,
    needsReview: true,
    reviewNotes: '',
  }
}

export function NewTermsTemplateSlideOver({
  open,
  onOpenChange,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (template: TermsTemplate) => void
}) {
  const [draft, setDraft] = useState<TermsTemplateDraft>(createTermsTemplateDraft)
  const [tab, setTab] = useState<'details' | 'clauses' | 'history'>('details')

  const reset = () => {
    setDraft(createTermsTemplateDraft())
    setTab('details')
  }

  const handleSave = () => {
    const name = draft.name.trim() || 'Untitled terms template'
    const chineseReady = Boolean(draft.paymentTermsZh.trim() || draft.language === 'Chinese')
    const englishReady = Boolean(draft.paymentTermsEn.trim() || draft.language === 'English')
    onSave({
      id: `tt-${Date.now()}`,
      name,
      code: draft.code.trim() || `TERMS-${Date.now()}`,
      language: draft.language,
      clauses: 0,
      source: draft.source.trim(),
      paymentTermsZh: draft.paymentTermsZh,
      paymentTermsEn: draft.paymentTermsEn,
      reviewNotes: draft.reviewNotes,
      chineseReady,
      englishReady,
      needsReview: draft.needsReview,
      isDefault: draft.isDefault,
      active: draft.active,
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
      title="New terms template"
      description="Payment terms and clauses reused when issuing official quotations."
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
          <Badge tone="blue">中文</Badge>
          <Badge tone="blue">EN</Badge>
          {draft.needsReview ? <Badge tone="amber">Needs review</Badge> : null}
        </div>
        <div className="flex gap-4 border-b border-slate-200">
          {([
            ['details', 'Details'],
            ['clauses', 'Clauses (0)'],
            ['history', 'History'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`-mb-px border-b-2 px-1 pb-2 text-sm font-medium ${
                tab === id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === 'details' ? (
          <div className="space-y-4">
            <Field label="Code">
              <TextInput
                value={draft.code}
                onChange={(e) => setDraft((prev) => ({ ...prev, code: e.target.value }))}
              />
            </Field>
            <Field label="Name">
              <TextInput
                value={draft.name}
                onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
              />
            </Field>
            <Field label="Source quotation">
              <TextInput
                value={draft.source}
                onChange={(e) => setDraft((prev) => ({ ...prev, source: e.target.value }))}
              />
            </Field>
            <Field label="Language">
              <TextSelect
                value={draft.language}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    language: e.target.value as TermsTemplate['language'],
                  }))
                }
              >
                <option value="Chinese">Chinese</option>
                <option value="English">English</option>
                <option value="Bilingual">Bilingual</option>
              </TextSelect>
            </Field>
            <Field label="Payment terms (Chinese)">
              <TextTextarea
                className="min-h-[120px]"
                value={draft.paymentTermsZh}
                onChange={(e) => setDraft((prev) => ({ ...prev, paymentTermsZh: e.target.value }))}
              />
            </Field>
            <Field label="Payment terms (English)">
              <TextTextarea
                className="min-h-[120px]"
                value={draft.paymentTermsEn}
                onChange={(e) => setDraft((prev) => ({ ...prev, paymentTermsEn: e.target.value }))}
              />
            </Field>
            <ToggleSwitch
              label="Active"
              checked={draft.active}
              onCheckedChange={(active) => setDraft((prev) => ({ ...prev, active }))}
            />
            <ToggleSwitch
              label="Default template"
              hint="Pre-selected when a new official quotation is drafted."
              checked={draft.isDefault}
              onCheckedChange={(isDefault) => setDraft((prev) => ({ ...prev, isDefault }))}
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
            {tab === 'clauses'
              ? 'Clause editing opens after the template is saved.'
              : 'History will list saves after the template is created.'}
          </p>
        )}
      </div>
    </SlideOver>
  )
}
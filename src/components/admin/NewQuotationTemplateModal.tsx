import { useState } from 'react'
import type { QuotationTemplate } from '../../data/adminMock'
import { DEMO_ADMIN_NAME } from '../../data/userAccess'
import { Button } from '../ui/Button'
import { CenterModal } from '../ui/CenterModal'
import { Field, TextInput } from '../ui/Field'

export function NewQuotationTemplateModal({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (template: QuotationTemplate) => void
}) {
  const [name, setName] = useState('ZERO2 Standard Official Quotation')
  const [code, setCode] = useState('ZERO2-STD-OQ-V2')

  const reset = () => {
    setName('ZERO2 Standard Official Quotation')
    setCode('ZERO2-STD-OQ-V2')
  }

  const handleCreate = () => {
    const trimmedName = name.trim()
    const trimmedCode = code.trim().toUpperCase()
    if (!trimmedName || !trimmedCode) return
    onCreate({
      id: `qt-${Date.now()}`,
      name: trimmedName,
      code: trimmedCode,
      version: 'v1',
      published: false,
      status: 'Draft',
      updatedAt: new Date().toISOString(),
      updatedBy: DEMO_ADMIN_NAME,
    })
    onOpenChange(false)
    reset()
  }

  return (
    <CenterModal
      open={open}
      onOpenChange={(next) => {
        if (!next) reset()
        onOpenChange(next)
      }}
      title="New template"
      footer={
        <>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleCreate}>
            Create
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Template name">
          <TextInput value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Code" hint="Uppercase letters, numbers and hyphens. Must be unique.">
          <TextInput value={code} onChange={(e) => setCode(e.target.value)} />
        </Field>
      </div>
    </CenterModal>
  )
}
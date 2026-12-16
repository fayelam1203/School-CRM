import { useMemo, useState, type ReactNode } from 'react'
import type { ServiceItem } from '../../data/adminMock'
import { SERVICE_ITEM_CATEGORIES } from '../../data/serviceItemMasterSeed'
import { Button } from '../ui/Button'
import { Field, TextInput, TextSelect, TextTextarea } from '../ui/Field'
import { SlideOver } from '../ui/SlideOver'
import { ToggleSwitch } from './ToggleSwitch'

type SchoolTab = 'kindergarten' | 'primary' | 'secondary'

interface VariantDraft {
  applicable: boolean
  applicabilityReviewed: boolean
  nameZh: string
  nameEn: string
  descriptionZh: string
  descriptionEn: string
  defaultUnitPriceHkd: string
  needsReview: boolean
  reviewNotes: string
}

interface ServiceItemDraft {
  categoryCode: string
  displaySequence: string
  quantityIncrement: string
  unitCode: string
  unitLabelZh: string
  unitLabelEn: string
  itemNeedsReview: boolean
  itemReviewNotes: string
  kindergarten: VariantDraft
  primary: VariantDraft
  secondary: VariantDraft
}

function emptyVariant(): VariantDraft {
  return {
    applicable: false,
    applicabilityReviewed: false,
    nameZh: '',
    nameEn: '',
    descriptionZh: '',
    descriptionEn: '',
    defaultUnitPriceHkd: '',
    needsReview: true,
    reviewNotes: '',
  }
}

export function createServiceItemDraft(nextSequence: number): ServiceItemDraft {
  return {
    categoryCode: 'A',
    displaySequence: String(nextSequence),
    quantityIncrement: '1',
    unitCode: '',
    unitLabelZh: '',
    unitLabelEn: '',
    itemNeedsReview: true,
    itemReviewNotes: '',
    kindergarten: { ...emptyVariant(), applicable: true },
    primary: emptyVariant(),
    secondary: emptyVariant(),
  }
}

const TAB_LABELS: Record<SchoolTab, string> = {
  kindergarten: 'Kindergarten',
  primary: 'Primary',
  secondary: 'Secondary',
}

const TAB_APPLICABLE_LABEL: Record<SchoolTab, string> = {
  kindergarten: 'Applicable to Kindergarten',
  primary: 'Applicable to Primary',
  secondary: 'Applicable to Secondary',
}

export function AddServiceItemSlideOver({
  open,
  onOpenChange,
  nextSequence,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  nextSequence: number
  onSave: (item: ServiceItem) => void
}) {
  const [tab, setTab] = useState<SchoolTab>('kindergarten')
  const [draft, setDraft] = useState<ServiceItemDraft>(() => createServiceItemDraft(nextSequence))

  const categoryLabel = useMemo(
    () => SERVICE_ITEM_CATEGORIES.find((c) => c.value === draft.categoryCode)?.label ?? '',
    [draft.categoryCode],
  )

  const reset = () => {
    setDraft(createServiceItemDraft(nextSequence))
    setTab('kindergarten')
  }

  const updateVariant = (school: SchoolTab, patch: Partial<VariantDraft>) => {
    setDraft((prev) => ({ ...prev, [school]: { ...prev[school], ...patch } }))
  }

  const handleSave = () => {
    const variants: Array<{ key: 'K' | 'P' | 'S'; tab: SchoolTab }> = [
      { key: 'K', tab: 'kindergarten' },
      { key: 'P', tab: 'primary' },
      { key: 'S', tab: 'secondary' },
    ]
    const appliesTo = variants
      .filter(({ tab: school }) => draft[school].applicable)
      .map(({ key }) => key)
    const primaryVariant =
      (['kindergarten', 'primary', 'secondary'] as const)
        .map((school) => draft[school])
        .find((v) => v.applicable && (v.nameZh.trim() || v.nameEn.trim())) ?? draft.kindergarten

    const defaultPriceHkd = Number(primaryVariant.defaultUnitPriceHkd.replace(/,/g, '')) || 0
    const nameZh = primaryVariant.nameZh.trim() || draft.unitLabelZh || '新服務項目'
    const nameEn = primaryVariant.nameEn.trim() || draft.unitLabelEn || 'New service item'

    const item: ServiceItem = {
      id: `si-${Date.now()}`,
      displaySequence: Number(draft.displaySequence) || nextSequence,
      categoryCode: draft.categoryCode,
      categoryLabel,
      nameZh,
      nameEn,
      unitCode: draft.unitCode.trim() || 'item',
      unitLabelZh: draft.unitLabelZh.trim() || '項',
      unitLabelEn: draft.unitLabelEn.trim() || 'Item',
      quantityIncrement: Number(draft.quantityIncrement) || 1,
      defaultPriceHkd,
      appliesTo: appliesTo.length ? appliesTo : ['K'],
      chineseReady: Boolean(nameZh),
      englishReady: Boolean(nameEn),
      needsReview: draft.itemNeedsReview || primaryVariant.needsReview,
      status: 'Active',
      updatedAt: new Date().toISOString().slice(0, 10),
    }
    onSave(item)
    onOpenChange(false)
    reset()
  }

  const activeVariant = draft[tab]

  return (
    <SlideOver
      open={open}
      onOpenChange={(next) => {
        if (!next) reset()
        onOpenChange(next)
      }}
      title="Add Service Item"
      description="Create a service item and its Kindergarten / Primary / Secondary variants."
      wide
      footer={
        <>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label="ZERO2 Category">
          <TextSelect
            value={draft.categoryCode}
            onChange={(e) => setDraft((prev) => ({ ...prev, categoryCode: e.target.value }))}
          >
            {SERVICE_ITEM_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </TextSelect>
        </Field>
        <TwoCol>
          <Field label="Display sequence">
            <TextInput
              inputMode="numeric"
              value={draft.displaySequence}
              onChange={(e) => setDraft((prev) => ({ ...prev, displaySequence: e.target.value }))}
            />
          </Field>
          <Field label="Quantity increment">
            <TextInput
              inputMode="numeric"
              value={draft.quantityIncrement}
              onChange={(e) => setDraft((prev) => ({ ...prev, quantityIncrement: e.target.value }))}
            />
          </Field>
        </TwoCol>
        <Field label="Unit code">
          <TextInput
            placeholder="e.g. account_year"
            value={draft.unitCode}
            onChange={(e) => setDraft((prev) => ({ ...prev, unitCode: e.target.value }))}
          />
        </Field>
        <TwoCol>
          <Field label="Unit label (中文)">
            <TextInput
              placeholder="例如 帳戶／年"
              value={draft.unitLabelZh}
              onChange={(e) => setDraft((prev) => ({ ...prev, unitLabelZh: e.target.value }))}
            />
          </Field>
          <Field label="Unit label (English)">
            <TextInput
              placeholder="e.g. Account / Year"
              value={draft.unitLabelEn}
              onChange={(e) => setDraft((prev) => ({ ...prev, unitLabelEn: e.target.value }))}
            />
          </Field>
        </TwoCol>
        <ToggleSwitch
          label="Item needs review"
          hint="Flag unresolved unit, pricing or wording questions."
          checked={draft.itemNeedsReview}
          onCheckedChange={(itemNeedsReview) => setDraft((prev) => ({ ...prev, itemNeedsReview }))}
        />
        <Field label="Item review notes">
          <TextTextarea
            value={draft.itemReviewNotes}
            onChange={(e) => setDraft((prev) => ({ ...prev, itemReviewNotes: e.target.value }))}
          />
        </Field>

        <div>
          <div className="flex gap-4 border-b border-slate-200">
            {(['kindergarten', 'primary', 'secondary'] as const).map((school) => (
              <button
                key={school}
                type="button"
                onClick={() => setTab(school)}
                className={`-mb-px border-b-2 px-1 pb-2 text-sm font-medium ${
                  tab === school
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {TAB_LABELS[school]}
              </button>
            ))}
          </div>
          <div className="space-y-4 pt-4">
            <ToggleSwitch
              label={TAB_APPLICABLE_LABEL[tab]}
              checked={activeVariant.applicable}
              onCheckedChange={(applicable) => updateVariant(tab, { applicable })}
            />
            <ToggleSwitch
              label="Applicability reviewed"
              checked={activeVariant.applicabilityReviewed}
              onCheckedChange={(applicabilityReviewed) => updateVariant(tab, { applicabilityReviewed })}
            />
            <Field label="Name (中文)">
              <TextInput
                value={activeVariant.nameZh}
                onChange={(e) => updateVariant(tab, { nameZh: e.target.value })}
              />
            </Field>
            <Field label="Name (English)">
              <TextInput
                value={activeVariant.nameEn}
                onChange={(e) => updateVariant(tab, { nameEn: e.target.value })}
              />
            </Field>
            <Field label="Description (中文)">
              <TextTextarea
                value={activeVariant.descriptionZh}
                onChange={(e) => updateVariant(tab, { descriptionZh: e.target.value })}
              />
            </Field>
            <Field label="Description (English)">
              <TextTextarea
                value={activeVariant.descriptionEn}
                onChange={(e) => updateVariant(tab, { descriptionEn: e.target.value })}
              />
            </Field>
            <Field label="Default unit price (HK$)">
              <TextInput
                inputMode="decimal"
                value={activeVariant.defaultUnitPriceHkd}
                onChange={(e) => updateVariant(tab, { defaultUnitPriceHkd: e.target.value })}
              />
            </Field>
            <ToggleSwitch
              label="Variant needs review"
              checked={activeVariant.needsReview}
              onCheckedChange={(needsReview) => updateVariant(tab, { needsReview })}
            />
            <Field label="Variant review notes">
              <TextTextarea
                value={activeVariant.reviewNotes}
                onChange={(e) => updateVariant(tab, { reviewNotes: e.target.value })}
              />
            </Field>
          </div>
        </div>
      </div>
    </SlideOver>
  )
}

function TwoCol({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>
}
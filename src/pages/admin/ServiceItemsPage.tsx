import { Pencil, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AddServiceItemSlideOver } from '../../components/admin/AddServiceItemSlideOver'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextInput, TextSelect } from '../../components/ui/Field'
import { SERVICE_ITEM_CATEGORIES } from '../../data/serviceItemMasterSeed'
import { useAdmin } from '../../context/AdminContext'
import { formatHkd } from '../../utils/format'

export function ServiceItemsPage() {
  const { serviceItems, upsertServiceItem } = useAdmin()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [schoolType, setSchoolType] = useState('all')
  const [status, setStatus] = useState('Active')
  const [review, setReview] = useState('any')
  const [readiness, setReadiness] = useState('any')
  const [drawerOpen, setDrawerOpen] = useState(false)

  const stats = useMemo(() => {
    const total = serviceItems.length
    const active = serviceItems.filter((i) => i.status === 'Active').length
    const needsReview = serviceItems.filter((i) => i.needsReview).length
    const chineseReady = serviceItems.filter((i) => i.chineseReady).length
    const englishReady = serviceItems.filter((i) => i.englishReady).length
    return { total, active, needsReview, chineseReady, englishReady }
  }, [serviceItems])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return serviceItems
      .filter((item) => {
        if (status !== 'all' && item.status !== status) return false
        if (category !== 'all' && item.categoryCode !== category) return false
        if (schoolType !== 'all' && !item.appliesTo.includes(schoolType as 'K' | 'P' | 'S')) {
          return false
        }
        if (review === 'needs' && !item.needsReview) return false
        if (review === 'ok' && item.needsReview) return false
        if (readiness === 'zh' && !item.chineseReady) return false
        if (readiness === 'en' && !item.englishReady) return false
        if (!q) return true
        return (
          item.nameZh.toLowerCase().includes(q) ||
          item.nameEn.toLowerCase().includes(q) ||
          item.unitLabelZh.includes(q) ||
          item.unitLabelEn.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => a.displaySequence - b.displaySequence)
  }, [serviceItems, search, category, schoolType, status, review, readiness])

  const nextSequence = useMemo(
    () => Math.max(0, ...serviceItems.map((i) => i.displaySequence)) + 1,
    [serviceItems],
  )

  return (
    <AdminSubpage
      shellTitle="Service Items"
      title="Service Item Master"
      description="Live Local+ service items with Kindergarten / Primary / Secondary variants."
      actions={
        <Button size="sm" type="button" onClick={() => setDrawerOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Service Item
        </Button>
      }
    >
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: 'Total items', value: stats.total },
          { label: 'Active', value: stats.active },
          { label: 'Needs review', value: stats.needsReview },
          { label: 'Chinese ready', value: stats.chineseReady },
          { label: 'English ready', value: stats.englishReady },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader
          title="Filter service items"
          description="Search by name or unit."
          action={<Badge tone="slate">{filtered.length} items</Badge>}
        />
        <CardBody className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <TextInput
              className="pl-9"
              placeholder="Search Chinese or English name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <TextSelect value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="all">All categories</option>
              {SERVICE_ITEM_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </TextSelect>
            <TextSelect value={schoolType} onChange={(e) => setSchoolType(e.target.value)}>
              <option value="all">All school types</option>
              <option value="K">Kindergarten</option>
              <option value="P">Primary</option>
              <option value="S">Secondary</option>
            </TextSelect>
            <TextSelect value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="Active">Active</option>
              <option value="Archived">Archived</option>
            </TextSelect>
            <TextSelect value={review} onChange={(e) => setReview(e.target.value)}>
              <option value="any">Any review state</option>
              <option value="needs">Needs review</option>
              <option value="ok">Reviewed</option>
            </TextSelect>
            <TextSelect value={readiness} onChange={(e) => setReadiness(e.target.value)}>
              <option value="any">Any readiness</option>
              <option value="zh">Chinese ready</option>
              <option value="en">English ready</option>
            </TextSelect>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-3">#</th>
                  <th className="px-3 py-3">Cat.</th>
                  <th className="px-3 py-3">Service item</th>
                  <th className="px-3 py-3">Unit</th>
                  <th className="px-3 py-3">Default price</th>
                  <th className="px-3 py-3">Applies to</th>
                  <th className="px-3 py-3">Readiness</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-3 text-slate-500">{item.displaySequence}</td>
                    <td className="px-3 py-3 font-medium text-slate-700">{item.categoryCode}</td>
                    <td className="px-3 py-3">
                      <div className="font-medium text-slate-900">{item.nameZh}</div>
                      <div className="text-xs text-slate-500">{item.nameEn}</div>
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      <UnitCell zh={item.unitLabelZh} en={item.unitLabelEn} />
                    </td>
                    <td className="px-3 py-3 text-slate-600">{formatHkd(item.defaultPriceHkd)}</td>
                    <td className="px-3 py-3">
                      <AppliesToBadges appliesTo={item.appliesTo} />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Badge tone={item.chineseReady ? 'blue' : 'slate'}>中文</Badge>
                        <Badge tone={item.englishReady ? 'blue' : 'slate'}>EN</Badge>
                        {item.needsReview ? <Badge tone="amber">Needs review</Badge> : null}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={item.status === 'Active' ? 'green' : 'slate'}>{item.status}</Badge>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button type="button" className="rounded-md p-2 text-slate-500 hover:bg-slate-100">
                        <Pencil className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <AddServiceItemSlideOver
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        nextSequence={nextSequence}
        onSave={upsertServiceItem}
      />
    </AdminSubpage>
  )
}

function UnitCell({ zh, en }: { zh: string; en: string }) {
  return (
    <span>
      {zh}
      <span className="text-slate-400"> · </span>
      {en}
    </span>
  )
}

function AppliesToBadges({ appliesTo }: { appliesTo: Array<'K' | 'P' | 'S'> }) {
  return (
    <span className="inline-flex gap-1">
      {(['K', 'P', 'S'] as const).map((level) => (
        <Badge key={level} tone={appliesTo.includes(level) ? 'blue' : 'slate'}>
          {level}
        </Badge>
      ))}
    </span>
  )
}
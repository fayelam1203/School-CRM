import {
  ArrowDown,
  ArrowUp,
  List,
  Pencil,
  Plus,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { AdminBackLink } from '../../components/admin/AdminBackLink'
import { AppShell } from '../../components/layout/AppShell'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import {
  DROPDOWN_CATEGORIES,
  formatUsage,
  type DropdownCategory,
  type DropdownValue,
} from '../../data/dropdownSettings'
import { cn } from '../../utils/cn'

function cloneCategories(): DropdownCategory[] {
  return structuredClone(DROPDOWN_CATEGORIES)
}

export function DropdownSettingsPage() {
  const [categories, setCategories] = useState(cloneCategories)
  const [selectedId, setSelectedId] = useState(DROPDOWN_CATEGORIES[0].id)

  const selected = useMemo(
    () => categories.find((c) => c.id === selectedId) ?? categories[0],
    [categories, selectedId],
  )

  const stats = useMemo(() => {
    const total = selected.values.length
    const active = selected.values.filter((v) => v.status === 'Active').length
    const inactive = total - active
    return { total, active, inactive }
  }, [selected])

  const updateValues = (recipe: (values: DropdownValue[]) => DropdownValue[]) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === selected.id ? { ...cat, values: recipe(cat.values) } : cat,
      ),
    )
  }

  const moveValue = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= selected.values.length) return
    if (selected.id === 'project-stages') {
      const ok = window.confirm(
        'Reordering Project Stages affects reporting and stage progression. Continue?',
      )
      if (!ok) return
    }
    updateValues((values) => {
      const next = [...values]
      const [row] = next.splice(index, 1)
      next.splice(target, 0, row)
      return next
    })
  }

  const toggleActive = (index: number) => {
    updateValues((values) =>
      values.map((v, i) =>
        i === index
          ? {
              ...v,
              status: v.status === 'Active' ? 'Inactive' : 'Active',
            }
          : v,
      ),
    )
  }

  const editValue = (index: number) => {
    const current = selected.values[index]
    const nextLabel = window.prompt('Edit label', current.label)
    if (nextLabel == null) return
    const trimmed = nextLabel.trim()
    if (!trimmed) return
    updateValues((values) =>
      values.map((v, i) => (i === index ? { ...v, label: trimmed } : v)),
    )
  }

  const addValue = () => {
    const label = window.prompt('New value label')
    if (label == null) return
    const trimmed = label.trim()
    if (!trimmed) return
    updateValues((values) => [
      ...values,
      {
        id: `v-custom-${Date.now()}`,
        label: trimmed,
        status: 'Active',
        usage: null,
        type: 'Custom',
      },
    ])
  }

  return (
    <AppShell
      title="Dropdown Settings"
      description="Configure stages, QEF types, districts and other list values."
      actions={<span />}
    >
      <div className="mb-4">
        <AdminBackLink />
      </div>

      <div className="flex min-h-[640px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <nav
          aria-label="Dropdown categories"
          className="w-56 shrink-0 border-r border-slate-200 bg-slate-50/80 py-3"
        >
          <ul className="space-y-0.5 px-2">
            {categories.map((cat) => {
              const active = cat.id === selected.id
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(cat.id)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors',
                      active
                        ? 'bg-blue-50 font-semibold text-blue-700'
                        : 'font-medium text-slate-700 hover:bg-white hover:text-slate-900',
                    )}
                  >
                    <List
                      className={cn(
                        'h-4 w-4 shrink-0',
                        active ? 'text-blue-600' : 'text-slate-400',
                      )}
                    />
                    <span className="truncate">{cat.name}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="min-w-0 flex-1 p-6">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                {selected.name}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{selected.description}</p>
              <p className="mt-3 text-sm">
                <span className="font-medium text-slate-900">{stats.total} total</span>
                <span className="mx-2 text-slate-300">·</span>
                <span className="font-medium text-emerald-600">{stats.active} active</span>
                <span className="mx-2 text-slate-300">·</span>
                <span className="font-medium text-slate-400">
                  {stats.inactive} inactive
                </span>
              </p>
              {selected.warning ? (
                <p className="mt-2 text-sm text-amber-600">{selected.warning}</p>
              ) : null}
            </div>
            <Button size="sm" onClick={addValue}>
              <Plus className="h-4 w-4" />
              Add Value
            </Button>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="w-12 px-4 py-3">#</th>
                  <th className="px-4 py-3">Label</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Usage</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selected.values.map((value, index) => (
                  <tr
                    key={value.id}
                    className={cn(
                      value.status === 'Inactive' && 'bg-slate-50/60 text-slate-500',
                    )}
                  >
                    <td className="px-4 py-3 tabular-nums text-slate-500">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {value.label}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={value.status === 'Active' ? 'green' : 'slate'}>
                        {value.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatUsage(value.usage)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{value.type}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          className="inline-flex rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                          aria-label="Move up"
                          disabled={index === 0}
                          onClick={() => moveValue(index, -1)}
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="inline-flex rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                          aria-label="Move down"
                          disabled={index === selected.values.length - 1}
                          onClick={() => moveValue(index, 1)}
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => editValue(index)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleActive(index)}
                        >
                          {value.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  )
}

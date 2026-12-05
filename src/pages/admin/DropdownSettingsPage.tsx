import { Pencil, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextInput } from '../../components/ui/Field'
import { useAdmin } from '../../context/AdminContext'

export function DropdownSettingsPage() {
  const { dropdowns } = useAdmin()
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return dropdowns
    return dropdowns.filter(
      (d) =>
        d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q),
    )
  }, [dropdowns, search])

  return (
    <AdminSubpage
      shellTitle="Dropdown Settings"
      title="Dropdown Settings"
      description="Configure stages, QEF types, districts and other list values."
      actions={
        <Button size="sm" onClick={() => window.alert('Add list (mock)')}>
          <Plus className="h-4 w-4" />
          Add list
        </Button>
      }
    >
      <Card>
        <CardHeader
          title="Filter dropdown lists"
          description="Search configurable CRM list values."
          action={<Badge tone="slate">{filtered.length} lists</Badge>}
        />
        <CardBody className="space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <TextInput
              className="pl-9"
              placeholder="Search list name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">List</th>
                  <th className="px-4 py-3">Values</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{d.name}</div>
                      <div className="text-xs text-slate-500">{d.description}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{d.valueCount}</td>
                    <td className="px-4 py-3 text-slate-500">{d.updatedAt}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        className="inline-flex rounded-md p-2 text-slate-500 hover:bg-slate-100"
                        aria-label="Edit"
                      >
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
    </AdminSubpage>
  )
}

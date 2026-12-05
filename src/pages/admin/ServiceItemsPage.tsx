import { Pencil, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextInput, TextSelect } from '../../components/ui/Field'
import { useAdmin } from '../../context/AdminContext'
import { formatHkd } from '../../utils/format'

export function ServiceItemsPage() {
  const { serviceItems } = useAdmin()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('Active')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return serviceItems.filter((item) => {
      if (status !== 'all' && item.status !== status) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.variant.toLowerCase().includes(q)
      )
    })
  }, [serviceItems, search, status])

  return (
    <AdminSubpage
      shellTitle="Service Items"
      title="Service Items"
      description="Maintain the Live Local+ service item master, variants and default prices."
      actions={
        <Button size="sm" onClick={() => window.alert('Add service item (mock)')}>
          <Plus className="h-4 w-4" />
          Add item
        </Button>
      }
    >
      <Card>
        <CardHeader
          title="Filter service items"
          description="Search codes, names and variants."
          action={<Badge tone="slate">{filtered.length} items</Badge>}
        />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <TextInput
                className="pl-9"
                placeholder="Search code or name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <TextSelect className="w-40" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="Active">Active</option>
              <option value="Archived">Archived</option>
            </TextSelect>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Variant</th>
                  <th className="px-4 py-3">Default price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">{item.code}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{item.name}</td>
                    <td className="px-4 py-3 text-slate-600">{item.variant}</td>
                    <td className="px-4 py-3 text-slate-600">{formatHkd(item.defaultPriceHkd)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={item.status === 'Active' ? 'green' : 'slate'}>{item.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{item.updatedAt}</td>
                    <td className="px-4 py-3 text-right">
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
    </AdminSubpage>
  )
}

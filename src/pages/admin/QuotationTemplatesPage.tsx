import { Pencil, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextInput, TextSelect } from '../../components/ui/Field'
import { useAdmin } from '../../context/AdminContext'

export function QuotationTemplatesPage() {
  const { quotationTemplates } = useAdmin()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return quotationTemplates.filter((t) => {
      if (status !== 'all' && t.status !== status) return false
      if (!q) return true
      return (
        t.name.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.version.toLowerCase().includes(q)
      )
    })
  }, [quotationTemplates, search, status])

  return (
    <AdminSubpage
      shellTitle="Quotation Templates"
      title="Quotation Templates 報價單範本"
      description="Controlled visual template builder for the Official Quotation PDF."
      actions={
        <Button size="sm" onClick={() => window.alert('New quotation template (mock)')}>
          <Plus className="h-4 w-4" />
          New template
        </Button>
      }
    >
      <Card>
        <CardHeader
          title="Filter quotation templates"
          description="Official Quotation PDF visual templates."
          action={<Badge tone="slate">{filtered.length} templates</Badge>}
        />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <TextInput
                className="pl-9"
                placeholder="Search name or code"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <TextSelect className="w-40" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Archived">Archived</option>
            </TextSelect>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Template</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Version</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3">Updated by</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{t.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{t.code}</td>
                    <td className="px-4 py-3 text-slate-600">{t.version}</td>
                    <td className="px-4 py-3">
                      <Badge
                        tone={
                          t.status === 'Active' ? 'green' : t.status === 'Draft' ? 'amber' : 'slate'
                        }
                      >
                        {t.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{t.updatedAt}</td>
                    <td className="px-4 py-3 text-slate-600">{t.updatedBy}</td>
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

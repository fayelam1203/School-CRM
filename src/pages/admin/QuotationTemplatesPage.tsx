import { Copy, ExternalLink, Plus, Search, Star, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { NewQuotationTemplateModal } from '../../components/admin/NewQuotationTemplateModal'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextInput, TextSelect } from '../../components/ui/Field'
import { formatQuotationTemplateWhen } from '../../data/quotationTemplateSeed'
import { useAdmin } from '../../context/AdminContext'

export function QuotationTemplatesPage() {
  const { quotationTemplates, upsertQuotationTemplate } = useAdmin()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)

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
      description="Controlled visual templates for the Official Quotation PDF. Published versions are immutable and drive Draft previews; the formal issue workflow still applies."
      actions={
        <Button size="sm" type="button" onClick={() => setModalOpen(true)}>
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
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Version</th>
                  <th className="px-4 py-3">Last updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{t.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{t.code}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Badge tone="slate">{t.version}</Badge>
                        {t.published ? <Badge tone="blue">Published</Badge> : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      <UpdatedAtCell value={t.updatedAt} />
                      <div className="text-xs text-slate-400">{t.updatedBy}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="outline" size="sm" type="button">
                          Open
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                        <button type="button" className="rounded-md p-2 text-slate-500 hover:bg-slate-100" aria-label="Favourite">
                          <Star className="h-4 w-4" />
                        </button>
                        <button type="button" className="rounded-md p-2 text-slate-500 hover:bg-slate-100" aria-label="Duplicate">
                          <Copy className="h-4 w-4" />
                        </button>
                        <button type="button" className="rounded-md p-2 text-slate-500 hover:bg-slate-100" aria-label="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <NewQuotationTemplateModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onCreate={upsertQuotationTemplate}
      />
    </AdminSubpage>
  )
}

function UpdatedAtCell({ value }: { value: string }) {
  return <span>{formatQuotationTemplateWhen(value)}</span>
}
import { Pencil, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextInput, TextSelect } from '../../components/ui/Field'
import { useAdmin } from '../../context/AdminContext'

export function TermsTemplatesPage() {
  const { termsTemplates, setTermsActive } = useAdmin()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('Active')

  const stats = useMemo(() => {
    const templates = termsTemplates.length
    const active = termsTemplates.filter((t) => t.active).length
    const needsReview = termsTemplates.filter((t) => t.needsReview).length
    const chineseReady = termsTemplates.filter((t) => t.chineseReady).length
    const englishReady = termsTemplates.filter((t) => t.englishReady).length
    return { templates, active, needsReview, chineseReady, englishReady }
  }, [termsTemplates])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return termsTemplates.filter((t) => {
      if (status === 'Active' && !t.active) return false
      if (status === 'Inactive' && t.active) return false
      if (!q) return true
      return (
        t.name.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.source.toLowerCase().includes(q)
      )
    })
  }, [termsTemplates, search, status])

  return (
    <AdminSubpage
      shellTitle="Terms Templates"
      title="Terms Templates"
      description="Reusable payment terms and clauses for official quotations."
      actions={
        <Button size="sm" onClick={() => window.alert('Add Terms Template (mock)')}>
          <Plus className="h-4 w-4" />
          Add Terms Template
        </Button>
      }
    >
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: 'Templates', value: stats.templates },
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
          title="Filter terms templates"
          description="Search reusable clauses and template readiness."
          action={<Badge tone="slate">{filtered.length} templates</Badge>}
        />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <TextInput
                className="pl-9"
                placeholder="Search code, name, clause text."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <TextSelect className="w-40" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </TextSelect>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Template</th>
                  <th className="px-4 py-3">Language</th>
                  <th className="px-4 py-3">Clauses</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Readiness</th>
                  <th className="px-4 py-3">Active</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{t.name}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{t.code}</span>
                        {t.isDefault ? <Badge tone="slate">Default</Badge> : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{t.language}</td>
                    <td className="px-4 py-3 text-slate-600">{t.clauses}</td>
                    <td className="px-4 py-3 text-slate-500">{t.source || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Badge tone={t.chineseReady ? 'blue' : 'slate'}>中文</Badge>
                        <Badge tone={t.englishReady ? 'blue' : 'slate'}>EN</Badge>
                        {t.needsReview ? <Badge tone="amber">Needs review</Badge> : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={t.active}
                        onClick={() => setTermsActive(t.id, !t.active)}
                        className={`relative h-6 w-11 rounded-full transition-colors ${
                          t.active ? 'bg-blue-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                            t.active ? 'left-5' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </td>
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

import { Pencil, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { NewQefTemplateSlideOver } from '../../components/admin/NewQefTemplateSlideOver'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextInput, TextSelect } from '../../components/ui/Field'
import { QEF_PHASE_OPTIONS, QEF_SECTOR_OPTIONS } from '../../data/qefTemplateSeed'
import { useAdmin } from '../../context/AdminContext'

export function QefTemplatesPage() {
  const { qefTemplates, upsertQefTemplate } = useAdmin()
  const [search, setSearch] = useState('')
  const [sector, setSector] = useState('all')
  const [phase, setPhase] = useState('all')
  const [status, setStatus] = useState('Active')
  const [drawerOpen, setDrawerOpen] = useState(false)

  const stats = useMemo(() => {
    const templates = qefTemplates.length
    const active = qefTemplates.filter((t) => t.status === 'Active').length
    return { templates, active }
  }, [qefTemplates])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return qefTemplates.filter((t) => {
      if (sector !== 'all' && t.sectorKey !== sector) return false
      if (phase !== 'all' && t.phaseKey !== phase) return false
      if (status === 'Active' && t.status !== 'Active') return false
      if (status === 'Draft' && t.status !== 'Draft') return false
      if (!q) return true
      return (
        t.code.toLowerCase().includes(q) ||
        t.nameZh.includes(q) ||
        t.nameEn.toLowerCase().includes(q) ||
        t.programmeNameZh.includes(q)
      )
    })
  }, [qefTemplates, search, sector, phase, status])

  return (
    <AdminSubpage
      shellTitle="QEF Templates"
      title="QEF Templates"
      description="Structured QEF plan templates by school sector and phase."
      actions={
        <Button size="sm" type="button" onClick={() => setDrawerOpen(true)}>
          <Plus className="h-4 w-4" />
          New QEF template
        </Button>
      }
    >
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        {[
          { label: 'Templates', value: stats.templates },
          { label: 'Active', value: stats.active },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader
          title="Filter QEF templates"
          description="Search by code, name, phase and readiness"
          action={<Badge tone="slate">{filtered.length} templates</Badge>}
        />
        <CardBody className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <TextInput
              className="pl-9"
              placeholder="Search code, name, programme"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <TextSelect value={sector} onChange={(e) => setSector(e.target.value)}>
              <option value="all">All sectors</option>
              {QEF_SECTOR_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </TextSelect>
            <TextSelect value={phase} onChange={(e) => setPhase(e.target.value)}>
              <option value="all">All phases</option>
              {QEF_PHASE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </TextSelect>
            <TextSelect value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
            </TextSelect>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Template</th>
                  <th className="px-4 py-3">Sector</th>
                  <th className="px-4 py-3">Phase</th>
                  <th className="px-4 py-3">Sections</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{t.nameZh}</div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {t.code} · {t.nameEn}
                      </div>
                      {t.needsReview ? (
                        <div className="mt-1">
                          <Badge tone="amber">Needs review</Badge>
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{t.sectorLabel}</td>
                    <td className="px-4 py-3 text-slate-600">{t.phaseLabel}</td>
                    <td className="px-4 py-3 text-slate-600">{t.sections}</td>
                    <td className="px-4 py-3">
                      <Badge tone={t.status === 'Active' ? 'green' : 'amber'}>{t.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{t.updatedAt}</td>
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

      <NewQefTemplateSlideOver
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onSave={upsertQefTemplate}
      />
    </AdminSubpage>
  )
}
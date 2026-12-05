import { Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextInput, TextSelect } from '../../components/ui/Field'
import { useAdmin } from '../../context/AdminContext'

export function PartnerAccountsPage() {
  const { partners } = useAdmin()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return partners.filter((p) => {
      if (status !== 'all' && p.status !== status) return false
      if (!q) return true
      return (
        p.organisation.toLowerCase().includes(q) ||
        p.contactName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
      )
    })
  }, [partners, search, status])

  return (
    <AdminSubpage
      shellTitle="Partner Accounts"
      title="Partner Accounts"
      description="Create partner organisations and invite or deactivate external partner users."
      actions={
        <Button size="sm" onClick={() => window.alert('Invite partner (mock)')}>
          <Plus className="h-4 w-4" />
          Invite partner
        </Button>
      }
    >
      <Card>
        <CardHeader
          title="Filter partners"
          description="Search partner organisations and invite state."
          action={<Badge tone="slate">{filtered.length} partners</Badge>}
        />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <TextInput
                className="pl-9"
                placeholder="Organisation, contact or email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <TextSelect className="w-40" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="Active">Active</option>
              <option value="Invited">Invited</option>
              <option value="Deactivated">Deactivated</option>
            </TextSelect>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Organisation</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Users</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{p.organisation}</td>
                    <td className="px-4 py-3 text-slate-600">{p.contactName}</td>
                    <td className="px-4 py-3 text-slate-600">{p.email}</td>
                    <td className="px-4 py-3 text-slate-600">{p.users}</td>
                    <td className="px-4 py-3">
                      <Badge
                        tone={
                          p.status === 'Active' ? 'green' : p.status === 'Invited' ? 'amber' : 'slate'
                        }
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{p.updatedAt}</td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="outline" size="sm">
                        Manage
                      </Button>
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

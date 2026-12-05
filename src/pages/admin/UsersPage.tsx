import { Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextInput, TextSelect } from '../../components/ui/Field'
import { SlideOver } from '../../components/ui/SlideOver'
import { useAdmin } from '../../context/AdminContext'
import { SYSTEM_ROLES, type AdminRoleId, type AdminUser } from '../../data/adminMock'

function roleLabel(roleId: AdminRoleId | null) {
  if (!roleId) return 'Awaiting role'
  return SYSTEM_ROLES.find((r) => r.id === roleId)?.name.toLowerCase() ?? roleId
}

export function UsersPage() {
  const { users } = useAdmin()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | AdminRoleId | 'awaiting'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | AdminUser['status']>('all')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [viewUser, setViewUser] = useState<AdminUser | null>(null)

  const stats = useMemo(() => {
    const total = users.length
    const active = users.filter((u) => u.status === 'active').length
    const awaiting = users.filter((u) => u.roleId === null).length
    const admins = users.filter((u) => u.roleId === 'admin').length
    return { total, active, awaiting, admins }
  }, [users])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter((u) => {
      if (roleFilter === 'awaiting' && u.roleId !== null) return false
      if (roleFilter !== 'all' && roleFilter !== 'awaiting' && u.roleId !== roleFilter) return false
      if (statusFilter !== 'all' && u.status !== statusFilter) return false
      if (!q) return true
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        roleLabel(u.roleId).includes(q) ||
        u.jobTitle.toLowerCase().includes(q)
      )
    })
  }, [users, search, roleFilter, statusFilter])

  return (
    <AdminSubpage
      shellTitle="Users"
      shellDescription="Manage CRM users, roles and account access."
      title="Users"
      description="Manage CRM users, roles and account access."
      showHkTime
      actions={
        <Button size="sm" onClick={() => setInviteOpen(true)}>
          <Plus className="h-4 w-4" />
          How to invite
        </Button>
      }
    >
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Users', value: stats.total },
          { label: 'Active', value: stats.active },
          { label: 'Awaiting Role', value: stats.awaiting },
          { label: 'Admins', value: stats.admins },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm"
          >
            <p className="text-xs font-medium text-slate-500">{s.label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader
          title="Filter users"
          description="Find staff accounts by name, email, role, or account state."
          action={
            <Badge tone="slate">
              {filtered.length} of {users.length} users
            </Badge>
          }
        />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <TextInput
                className="pl-9"
                placeholder="Name or email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <TextSelect
              className="w-40"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
            >
              <option value="all">All Roles</option>
              {SYSTEM_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
              <option value="awaiting">Awaiting role</option>
            </TextSelect>
            <TextSelect
              className="w-40"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="invited">Invited</option>
              <option value="disabled">Disabled</option>
            </TextSelect>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Job Title</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Active</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filtered.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{user.name}</div>
                      <div className="text-xs text-slate-400">{user.shortId}…</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{user.email}</td>
                    <td className="px-4 py-3 text-slate-500">
                      {user.jobTitle === '—' ? '—' : user.jobTitle}
                    </td>
                    <td className="px-4 py-3">
                      {user.roleId ? (
                        <Badge tone="slate">{roleLabel(user.roleId)}</Badge>
                      ) : (
                        <Badge tone="amber">Awaiting role</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone="green">{user.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {user.lastActive
                        ? new Date(user.lastActive).toLocaleString('en-HK', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                            timeZone: 'Asia/Hong_Kong',
                          })
                        : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="outline" size="sm" onClick={() => setViewUser(user)}>
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <SlideOver
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        title="How to invite"
        description="Invite flow for CRM staff accounts"
      >
        <div className="space-y-4 text-sm text-slate-600">
          <p>
            Staff accounts are provisioned from your identity provider. After first sign-in, the user
            appears here with status <Badge tone="green">active</Badge> and role{' '}
            <Badge tone="amber">Awaiting role</Badge>.
          </p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Ask IT to grant the user SSO access to ZERO2 School Operations CRM.</li>
            <li>Have them complete first login so their profile syncs into Users.</li>
            <li>
              Open <strong>Roles &amp; Permissions</strong> (or View on the user) and assign a system
              role.
            </li>
            <li>Confirm navigation and record scope with Role Access Preview.</li>
          </ol>
          <p className="rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2 text-xs text-blue-800">
            Mock mode: invitations are simulated. Use Reset to seed data on the Admin hub to restore
            the 17 demo users.
          </p>
        </div>
      </SlideOver>

      <SlideOver
        open={Boolean(viewUser)}
        onOpenChange={(open) => {
          if (!open) setViewUser(null)
        }}
        title={viewUser?.name ?? 'User'}
        description={viewUser?.email}
      >
        {viewUser ? (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-slate-500">Role</p>
                <p className="mt-1 font-medium text-slate-900">{roleLabel(viewUser.roleId)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Status</p>
                <p className="mt-1 font-medium text-slate-900">{viewUser.status}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Job title</p>
                <p className="mt-1 font-medium text-slate-900">{viewUser.jobTitle}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">User id</p>
                <p className="mt-1 font-mono text-xs text-slate-700">{viewUser.id}</p>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Assignment changes are mocked locally and reflected in Roles &amp; Permissions audit
              history after a refresh of seed data.
            </p>
          </div>
        ) : null}
      </SlideOver>
    </AdminSubpage>
  )
}

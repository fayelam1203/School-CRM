import { Check, Copy, Plus, Search, UserPlus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Field, TextInput, TextSelect } from '../../components/ui/Field'
import { SlideOver } from '../../components/ui/SlideOver'
import { useAdmin } from '../../context/AdminContext'
import { SYSTEM_ROLES, type AdminRoleId, type AdminUser, type UserAccess } from '../../data/adminMock'
import { defaultAccessForRole } from '../../data/userAccess'

function roleLabel(roleId: AdminRoleId | null) {
  if (!roleId) return 'Awaiting role'
  return SYSTEM_ROLES.find((r) => r.id === roleId)?.name.toLowerCase() ?? roleId
}

function demoSignInUrl() {
  if (typeof window === 'undefined') return 'https://zero2-school-crm.local/login'
  return `${window.location.origin}/login`
}

function shortIdFrom(value: string) {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0
  }
  return hash.toString(16).padStart(8, '0').slice(0, 8)
}

function statusTone(status: AdminUser['status']) {
  if (status === 'active') return 'green' as const
  if (status === 'invited') return 'amber' as const
  return 'slate' as const
}

const ACCESS_FIELDS: Array<{ key: keyof UserAccess; label: string; hint: string }> = [
  { key: 'canView', label: 'View CRM records', hint: 'See dashboards, schools, pipeline and reports.' },
  { key: 'canEdit', label: 'Edit CRM records', hint: 'Create and update schools, projects, quotes and activities.' },
  { key: 'canExport', label: 'Export reports', hint: 'Download CSV and financial report files.' },
  { key: 'canManageUsers', label: 'Manage users', hint: 'Invite people and assign roles or permissions.' },
]

const ONBOARD_STEPS = [
  'Send them the sign-in URL. Ask them to sign up with their work email (password or Google).',
  'After they sign in for the first time, they will appear in this list with no role assigned. They cannot access CRM data until you assign a role.',
  'Open their row here and click Assign Role to grant them access.',
]

function AccessChecklist({
  access,
  onChange,
}: {
  access: UserAccess
  onChange: (next: UserAccess) => void
}) {
  return (
    <div className="space-y-2">
      {ACCESS_FIELDS.map((field) => (
        <label
          key={field.key}
          className="flex cursor-pointer items-start gap-2 rounded-md border border-slate-200 bg-white px-3 py-2"
        >
          <input
            type="checkbox"
            className="mt-0.5"
            checked={access[field.key]}
            onChange={(e) => onChange({ ...access, [field.key]: e.target.checked })}
            aria-label={field.label}
          />
          <span>
            <span className="block text-sm font-medium text-slate-800">{field.label}</span>
            <span className="block text-xs text-slate-500">{field.hint}</span>
          </span>
        </label>
      ))}
    </div>
  )
}

export function UsersPage() {
  const { users, upsertUser } = useAdmin()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | AdminRoleId | 'awaiting'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | AdminUser['status']>('all')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [viewUser, setViewUser] = useState<AdminUser | null>(null)
  const [assignUser, setAssignUser] = useState<AdminUser | null>(null)
  const [assignRoleId, setAssignRoleId] = useState<AdminRoleId>('sales')
  const [assignAccess, setAssignAccess] = useState<UserAccess>(defaultAccessForRole('sales'))
  const [inviteName, setInviteName] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [invitePassword, setInvitePassword] = useState('')
  const [inviteRoleId, setInviteRoleId] = useState<AdminRoleId | ''>('')
  const [inviteAccess, setInviteAccess] = useState<UserAccess>(defaultAccessForRole(null))
  const [inviteError, setInviteError] = useState('')
  const [inviteNotice, setInviteNotice] = useState('')
  const [copied, setCopied] = useState(false)

  const signInUrl = demoSignInUrl()

  const stats = useMemo(() => {
    const total = users.length
    const active = users.filter((u) => u.status === 'active').length
    const awaiting = users.filter((u) => u.roleId === null).length
    return { total, active, awaiting }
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

  const resetInviteForm = () => {
    setInviteName('')
    setInviteEmail('')
    setInvitePassword('')
    setInviteRoleId('')
    setInviteAccess(defaultAccessForRole(null))
    setInviteError('')
    setInviteNotice('')
    setCopied(false)
  }

  const closeInvite = () => {
    setInviteOpen(false)
    resetInviteForm()
  }

  const copySignInUrl = async () => {
    try {
      await navigator.clipboard.writeText(signInUrl)
      setCopied(true)
    } catch {
      setCopied(false)
      setInviteNotice(`Sign-in URL: ${signInUrl}`)
    }
  }

  const sendInvite = () => {
    const name = inviteName.trim()
    const email = inviteEmail.trim().toLowerCase()
    const password = invitePassword
    if (!name) {
      setInviteError('Enter the team member’s name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInviteError('Enter a valid work email. The email is the login username.')
      return
    }
    if (password.length < 8) {
      setInviteError('Set a password of at least 8 characters so they can sign in.')
      return
    }
    if (users.some((u) => u.email.toLowerCase() === email)) {
      setInviteError('That email already has a CRM account.')
      return
    }

    const roleId = inviteRoleId || null
    const invited: AdminUser = {
      id: `u-invite-${Date.now()}`,
      name,
      email,
      jobTitle: '—',
      roleId,
      status: 'invited',
      lastActive: null,
      shortId: shortIdFrom(email),
      loginUsername: email,
      password,
      access: inviteAccess,
    }
    upsertUser(invited)
    setInviteError('')
    setInviteNotice(
      `${name} is invited. Login username is ${email}. Share the sign-in URL and the password you set so they can sign in.`,
    )
    setInviteName('')
    setInviteEmail('')
    setInvitePassword('')
    setInviteRoleId('')
    setInviteAccess(defaultAccessForRole(null))
  }

  const markFirstSignIn = (user: AdminUser) => {
    upsertUser({
      ...user,
      status: 'active',
      lastActive: new Date().toISOString(),
    })
  }

  const openAssign = (user: AdminUser) => {
    const nextRole = user.roleId ?? 'sales'
    setAssignUser(user)
    setAssignRoleId(nextRole)
    setAssignAccess(user.access ?? defaultAccessForRole(nextRole))
  }

  const saveAssignedRole = () => {
    if (!assignUser) return
    upsertUser({
      ...assignUser,
      roleId: assignRoleId,
      access: assignAccess,
      status: assignUser.status === 'invited' ? 'active' : assignUser.status,
    })
    setAssignUser(null)
  }

  return (
    <AdminSubpage
      shellTitle="Users"
      shellDescription="Manage CRM users, roles and account access."
      title="Users"
      description="Manage CRM users, roles and account access."
      showHkTime
      actions={
        <Button
          size="sm"
          onClick={() => {
            resetInviteForm()
            setInviteOpen(true)
          }}
        >
          <Plus className="h-4 w-4" />
          Invite User
        </Button>
      }
    >
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Total Users', value: stats.total },
          { label: 'Active', value: stats.active },
          { label: 'Awaiting Role', value: stats.awaiting },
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
                placeholder="Search users"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Filter users"
              />
            </div>
            <TextSelect
              className="w-40"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
              aria-label="Filter by role"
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
              aria-label="Filter by status"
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
                      <Badge tone={statusTone(user.status)}>{user.status}</Badge>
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
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-2">
                        {user.status === 'invited' ? (
                          <Button variant="outline" size="sm" onClick={() => markFirstSignIn(user)}>
                            Mark first sign-in
                          </Button>
                        ) : null}
                        <Button size="sm" onClick={() => openAssign(user)}>
                          {user.roleId ? 'Edit access' : 'Assign Role'}
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setViewUser(user)}>
                          View
                        </Button>
                      </div>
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
        onOpenChange={(open) => {
          if (open) setInviteOpen(true)
          else closeInvite()
        }}
        title="Invite User"
        footer={
          <Button className="bg-slate-900 text-white hover:bg-slate-800" onClick={closeInvite}>
            Got it
          </Button>
        }
      >
        <div className="space-y-5 text-sm text-slate-600">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              How to onboard a new team member
            </h3>
            <p className="mt-3">To add a team member to ZERO2 School CRM:</p>
            <ol className="mt-4 space-y-3">
              {ONBOARD_STEPS.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-2 text-slate-800">
              <UserPlus className="h-4 w-4" />
              <p className="text-sm font-semibold">Invite a team member</p>
            </div>
            <p className="text-xs text-slate-500">
              Demo invite path for this review build. Set a password here so the invited person can
              sign in. Their work email is the login username.
            </p>
            <Field label="Sign-in URL">
              <div className="flex gap-2">
                <TextInput readOnly value={signInUrl} aria-label="Sign-in URL" />
                <Button type="button" variant="outline" size="sm" onClick={copySignInUrl}>
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </Field>
            <Field label="Name">
              <TextInput
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="Full name"
                aria-label="Invitee name"
              />
            </Field>
            <Field label="Work email" hint="This email is the login username.">
              <TextInput
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="name@zero2.hk"
                aria-label="Invitee work email"
                autoComplete="off"
              />
            </Field>
            <Field label="Login username">
              <TextInput
                readOnly
                value={inviteEmail.trim().toLowerCase()}
                placeholder="Same as work email"
                aria-label="Login username"
              />
            </Field>
            <Field label="Password" hint="The invited person uses this password to sign in.">
              <TextInput
                type="password"
                value={invitePassword}
                onChange={(e) => setInvitePassword(e.target.value)}
                placeholder="At least 8 characters"
                aria-label="Invitee password"
                autoComplete="new-password"
              />
            </Field>
            <Field label="Role" hint="Leave as Assign later to keep them awaiting a role after first sign-in.">
              <TextSelect
                value={inviteRoleId}
                onChange={(e) => {
                  const next = e.target.value as AdminRoleId | ''
                  setInviteRoleId(next)
                  setInviteAccess(defaultAccessForRole(next || null))
                }}
                aria-label="Invitee role"
              >
                <option value="">Assign later</option>
                {SYSTEM_ROLES.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </TextSelect>
            </Field>
            <div>
              <p className="mb-2 text-xs font-medium text-slate-600">Permissions</p>
              <AccessChecklist access={inviteAccess} onChange={setInviteAccess} />
            </div>
            {inviteError ? <p className="text-xs text-rose-600">{inviteError}</p> : null}
            {inviteNotice ? (
              <p className="rounded-md border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                {inviteNotice}{' '}
                <Link className="font-medium underline" to="/login">
                  Open sign-in
                </Link>
              </p>
            ) : null}
            <Button type="button" size="sm" onClick={sendInvite}>
              Send invite
            </Button>
          </div>

          <p className="text-xs leading-5 text-slate-500">
            This flow keeps auth records aligned with real people — Lovable Cloud issues the
            credentials, this page grants the access.
          </p>
        </div>
      </SlideOver>

      <SlideOver
        open={Boolean(assignUser)}
        onOpenChange={(open) => {
          if (!open) setAssignUser(null)
        }}
        title={assignUser?.roleId ? 'Edit access' : 'Assign Role'}
        description={assignUser ? `${assignUser.name} · ${assignUser.email}` : undefined}
        footer={
          <>
            <Button variant="outline" onClick={() => setAssignUser(null)}>
              Cancel
            </Button>
            <Button onClick={saveAssignedRole}>Save access</Button>
          </>
        }
      >
        {assignUser ? (
          <div className="space-y-4 text-sm text-slate-600">
            <p>
              Set the system role and permissions for {assignUser.name}. Login username stays{' '}
              {assignUser.loginUsername || assignUser.email}.
            </p>
            <Field label="System role">
              <TextSelect
                value={assignRoleId}
                onChange={(e) => {
                  const next = e.target.value as AdminRoleId
                  setAssignRoleId(next)
                  setAssignAccess(defaultAccessForRole(next))
                }}
                aria-label="System role"
              >
                {SYSTEM_ROLES.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </TextSelect>
            </Field>
            <div>
              <p className="mb-2 text-xs font-medium text-slate-600">Permissions</p>
              <AccessChecklist access={assignAccess} onChange={setAssignAccess} />
            </div>
            <p className="text-xs text-slate-500">
              Elsa Lam can review role defaults from Roles &amp; Permissions. Per-user edit access
              saved here applies to this account.
            </p>
          </div>
        ) : null}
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
                <p className="text-xs text-slate-500">Login username</p>
                <p className="mt-1 font-medium text-slate-900">
                  {viewUser.loginUsername || viewUser.email}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Password</p>
                <p className="mt-1 font-medium text-slate-900">
                  {viewUser.password ? 'Set' : 'Not set'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Edit permission</p>
                <p className="mt-1 font-medium text-slate-900">
                  {viewUser.access?.canEdit ? 'Allowed' : 'Not allowed'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Job title</p>
                <p className="mt-1 font-medium text-slate-900">{viewUser.jobTitle}</p>
              </div>
            </div>
            {viewUser.status === 'invited' ? (
              <Button size="sm" onClick={() => markFirstSignIn(viewUser)}>
                Mark first sign-in
              </Button>
            ) : null}
            <Button size="sm" onClick={() => {
              setViewUser(null)
              openAssign(viewUser)
            }}>
              {viewUser.roleId ? 'Edit access' : 'Assign Role'}
            </Button>
          </div>
        ) : null}
      </SlideOver>
    </AdminSubpage>
  )
}

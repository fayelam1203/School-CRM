import { Check, RefreshCw, Shield, X } from 'lucide-react'
import { Fragment, useMemo, useState } from 'react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextSelect } from '../../components/ui/Field'
import { useAdmin } from '../../context/AdminContext'
import {
  PERMISSION_SECTIONS,
  ROLE_ACCESS_PREVIEW,
  SYSTEM_ROLES,
  type AdminRoleId,
  type PermissionValue,
} from '../../data/adminMock'

function PermissionCell({ value }: { value: PermissionValue }) {
  if (value === 'na') {
    return <span className="text-slate-300">—</span>
  }
  if (value) {
    return <Check className="mx-auto h-4 w-4 text-emerald-600" strokeWidth={3} />
  }
  return <X className="mx-auto h-4 w-4 text-slate-300" strokeWidth={2.5} />
}

function TagPill({ tag }: { tag: 'broad' | 'locked' | 'admin-only' }) {
  if (tag === 'broad') {
    return (
      <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
        broad
      </span>
    )
  }
  if (tag === 'admin-only') {
    return (
      <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
        admin-only
      </span>
    )
  }
  return (
    <span className="rounded-full bg-slate-400 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
      locked
    </span>
  )
}

export function RolesPermissionsPage() {
  const { users, auditHistory } = useAdmin()
  const [previewRole, setPreviewRole] = useState<AdminRoleId>('sales')
  const [focusRole, setFocusRole] = useState<AdminRoleId | null>(null)

  const roleStats = useMemo(() => {
    return SYSTEM_ROLES.map((role) => {
      const assigned = users.filter((u) => u.roleId === role.id)
      const active = assigned.filter((u) => u.status === 'active')
      return {
        ...role,
        userCount: assigned.length,
        activeCount: active.length,
      }
    })
  }, [users])

  const awaiting = useMemo(
    () => users.filter((u) => u.roleId === null),
    [users],
  )

  const preview = ROLE_ACCESS_PREVIEW[previewRole]

  return (
    <AdminSubpage
      shellTitle="Roles & Permissions"
      shellDescription="Live from the database — role assignments and permission grants update instantly."
      title="Roles & Permissions"
      description="Live from the database — role assignments and permission grants update instantly."
      showHkTime
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            window.alert('Recommended defaults restored (mock). Permission matrix unchanged in demo.')
          }
        >
          <RefreshCw className="h-4 w-4" />
          Reset to Recommended Defaults
        </Button>
      }
    >
      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {roleStats.map((role) => (
          <Card key={role.id}>
            <CardBody className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Shield className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{role.name}</p>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">System role</p>
                  </div>
                </div>
                <Badge tone="slate">
                  {role.userCount} {role.userCount === 1 ? 'user' : 'users'}
                </Badge>
              </div>
              <p className="text-sm leading-relaxed text-slate-500">{role.description}</p>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs font-medium text-emerald-600">{role.activeCount} active</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFocusRole(role.id)
                    setPreviewRole(role.id)
                    document.getElementById('permission-matrix')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                >
                  View Permissions
                </Button>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card className="mb-6">
        <CardHeader title={`Awaiting role assignment (${awaiting.length})`} />
        <CardBody>
          {awaiting.length === 0 ? (
            <p className="text-sm text-slate-500">No users awaiting a role.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {awaiting.map((u) => (
                <span
                  key={u.id}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm"
                >
                  {u.email.includes('@') && u.name.startsWith('UAT')
                    ? u.name
                    : u.email}
                </span>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <div id="permission-matrix" className="mb-6">
      <Card>
        <CardHeader
          title="Permission Matrix"
          description={
            focusRole
              ? `Highlighting ${SYSTEM_ROLES.find((r) => r.id === focusRole)?.name}. Admin implicitly holds every permission.`
              : 'Current permission records. Admin implicitly holds every permission.'
          }
        />
        <CardBody className="overflow-x-auto p-0">
          <table className="min-w-[920px] w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="sticky left-0 z-10 bg-white px-5 py-3 text-left">Permission</th>
                {SYSTEM_ROLES.map((role) => (
                  <th
                    key={role.id}
                    className={`px-3 py-3 text-center ${
                      focusRole === role.id ? 'bg-blue-50 text-blue-700' : ''
                    }`}
                  >
                    {role.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSION_SECTIONS.map((section) => (
                <Fragment key={section.id}>
                  <tr>
                    <td
                      colSpan={SYSTEM_ROLES.length + 1}
                      className="bg-sky-50 px-5 py-2 text-xs font-bold uppercase tracking-wide text-slate-700"
                    >
                      {section.title}
                    </td>
                  </tr>
                  {section.rows.map((row) => (
                    <tr key={row.id} className="border-b border-slate-100">
                      <td className="sticky left-0 z-10 bg-white px-5 py-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-slate-800">{row.label}</span>
                          {row.tags?.map((tag) => (
                            <TagPill key={tag} tag={tag} />
                          ))}
                        </div>
                      </td>
                      {SYSTEM_ROLES.map((role) => (
                        <td
                          key={role.id}
                          className={`px-3 py-2.5 text-center ${
                            focusRole === role.id ? 'bg-blue-50/50' : ''
                          }`}
                        >
                          <PermissionCell value={row.grants[role.id]} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>
      </div>

      <Card className="mb-6">
        <CardHeader
          title="Role Access Preview"
          description="Simulate what a role can see and do. This preview does not change your session."
          action={
            <label className="flex items-center gap-2 text-xs text-slate-600">
              Preview role
              <TextSelect
                className="w-40"
                value={previewRole}
                onChange={(e) => setPreviewRole(e.target.value as AdminRoleId)}
              >
                {SYSTEM_ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </TextSelect>
            </label>
          }
        />
        <CardBody className="grid gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
              Navigation visible
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
              {preview.navigation.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
              Permissions granted
            </p>
            <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto text-sm text-slate-700">
              {preview.granted.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Permissions withheld
            </p>
            <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto text-sm text-slate-600">
              {preview.withheld.length === 0 ? (
                <li>None</li>
              ) : (
                preview.withheld.map((item) => <li key={item}>{item}</li>)
              )}
            </ul>
          </div>
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-blue-700">
              Record scope
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">{preview.recordScope}</p>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Audit History"
          description="Recent permission and role-assignment changes recorded in the database."
        />
        <CardBody className="divide-y divide-slate-100 p-0">
          {auditHistory.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm text-slate-600"
            >
              <Badge tone="slate">{entry.role}</Badge>
              <span className="font-medium text-slate-800">{entry.action}</span>
              <span className="font-mono text-xs text-slate-500">{entry.detail}</span>
              <span className="ml-auto text-slate-700">{entry.actor}</span>
              <span className="text-xs text-slate-400">{entry.at}</span>
            </div>
          ))}
        </CardBody>
      </Card>
    </AdminSubpage>
  )
}

import { Archive, Pencil, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { TextInput, TextSelect } from '../../components/ui/Field'
import { useAdmin } from '../../context/AdminContext'
import { formatDate } from '../../utils/format'

export function Zero2EventsPage() {
  const { events, archiveEvent } = useAdmin()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('Active')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return events.filter((e) => {
      if (status !== 'all' && e.status !== status) return false
      if (!q) return true
      return (
        e.name.toLowerCase().includes(q) ||
        e.displayLabel.toLowerCase().includes(q)
      )
    })
  }, [events, search, status])

  return (
    <AdminSubpage
      shellTitle="ZERO2 Events"
      title="ZERO2 Events"
      description="Manage events available for Lead Source attribution."
      actions={
        <Button size="sm" onClick={() => window.alert('Add Event (mock)')}>
          <Plus className="h-4 w-4" />
          Add Event
        </Button>
      }
    >
      <Card>
        <CardHeader
          title="Filter events"
          description="Search the ZERO2 event master list"
          action={<Badge tone="slate">{filtered.length} events</Badge>}
        />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <TextInput
                className="pl-9"
                placeholder="Search event name or label.."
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
                  <th className="px-4 py-3">Event Name</th>
                  <th className="px-4 py-3">Event Date</th>
                  <th className="px-4 py-3">Display Label</th>
                  <th className="px-4 py-3">Projects Linked</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated At</th>
                  <th className="px-4 py-3">Updated By</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((event) => (
                  <tr key={event.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{event.name}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(event.eventDate)}</td>
                    <td className="px-4 py-3 text-slate-600">{event.displayLabel}</td>
                    <td className="px-4 py-3 text-slate-600">{event.projectsLinked} Projects</td>
                    <td className="px-4 py-3">
                      <Badge tone={event.status === 'Active' ? 'green' : 'slate'}>{event.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(event.updatedAt)}</td>
                    <td className="px-4 py-3 text-slate-600">{event.updatedBy}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          className="rounded-md p-2 text-slate-500 hover:bg-slate-100"
                          aria-label="Edit"
                          onClick={() => window.alert(`Edit ${event.name} (mock)`)}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="rounded-md p-2 text-slate-500 hover:bg-slate-100"
                          aria-label="Archive"
                          onClick={() => archiveEvent(event.id)}
                        >
                          <Archive className="h-4 w-4" />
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
    </AdminSubpage>
  )
}

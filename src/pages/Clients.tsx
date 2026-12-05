import { Building2, Mail, MapPin, Phone, Plus, Search, Trash2, User } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardBody } from '../components/ui/Card'
import { Field, TextInput, TextSelect } from '../components/ui/Field'
import { SlideOver } from '../components/ui/SlideOver'
import { useData } from '../context/DataContext'
import { CLIENT_TYPES, type Client, type ClientType } from '../types'
import { formatDate } from '../utils/format'

const emptyForm = (): Omit<Client, 'id'> => ({
  chineseName: '',
  englishName: '',
  clientType: 'Education',
  district: '',
  address: '',
  phone: '',
  email: '',
  website: '',
  primaryContact: '',
  firstContactDate: new Date().toISOString().slice(0, 10),
})

function clientTypeTone(type: ClientType) {
  switch (type) {
    case 'Education':
      return 'blue' as const
    case 'NGO':
      return 'green' as const
    case 'Enterprise':
      return 'slate' as const
    case 'Government':
      return 'amber' as const
    default:
      return 'slate' as const
  }
}

export function Clients() {
  const { clients, createClient, upsertClient, deleteClient } = useData()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<ClientType | 'all'>('all')
  const [districtFilter, setDistrictFilter] = useState('all')
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)

  const districts = useMemo(
    () => [...new Set(clients.map((c) => c.district).filter(Boolean))].sort(),
    [clients],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return clients.filter((c) => {
      if (typeFilter !== 'all' && c.clientType !== typeFilter) return false
      if (districtFilter !== 'all' && c.district !== districtFilter) return false
      if (!q) return true
      return (
        c.chineseName.toLowerCase().includes(q) ||
        c.englishName.toLowerCase().includes(q) ||
        c.primaryContact.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.address.toLowerCase().includes(q)
      )
    })
  }, [clients, search, typeFilter, districtFilter])

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm())
    setOpen(true)
  }

  const openEdit = (client: Client) => {
    setEditingId(client.id)
    setForm({
      chineseName: client.chineseName,
      englishName: client.englishName,
      clientType: client.clientType,
      district: client.district,
      address: client.address,
      phone: client.phone,
      email: client.email,
      website: client.website,
      primaryContact: client.primaryContact,
      firstContactDate: client.firstContactDate,
    })
    setOpen(true)
  }

  const handleSave = () => {
    if (!form.englishName.trim() && !form.chineseName.trim()) return
    if (editingId) {
      upsertClient({ ...form, id: editingId })
    } else {
      createClient(form)
    }
    setOpen(false)
  }

  const handleDelete = () => {
    if (!editingId) return
    if (!window.confirm('Delete this client from the directory?')) return
    deleteClient(editingId)
    setOpen(false)
  }

  const selectClass =
    'h-9 rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'

  return (
    <AppShell
      title="Clients"
      description="School and organisation directory"
      actions={
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Client
        </Button>
      }
    >
      <div className="space-y-4">
        <Card>
          <CardBody className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, contact, district, phone…"
                className="h-9 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <select
              className={selectClass}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as ClientType | 'all')}
            >
              <option value="all">All client types</option>
              {CLIENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              className={selectClass}
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
            >
              <option value="all">All districts</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </CardBody>
        </Card>

        <div className="flex items-center justify-between text-sm text-slate-600">
          <p>
            Showing <span className="font-semibold text-slate-900">{filtered.length}</span> of{' '}
            {clients.length} clients
          </p>
        </div>

        {filtered.length === 0 ? (
          <Card>
            <CardBody className="py-12 text-center text-slate-500">
              No clients match the current filters.
            </CardBody>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((client) => (
              <button
                key={client.id}
                type="button"
                onClick={() => openEdit(client)}
                className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-slate-900">
                      {client.chineseName || client.englishName}
                    </p>
                    {client.chineseName && client.englishName ? (
                      <p className="truncate text-sm text-slate-500">{client.englishName}</p>
                    ) : null}
                  </div>
                  <Badge tone={clientTypeTone(client.clientType)}>{client.clientType}</Badge>
                </div>
                <div className="space-y-2 text-sm text-slate-600">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <span>
                      <span className="font-medium text-slate-800">{client.district}</span>
                      {client.address ? (
                        <>
                          <br />
                          <span className="text-xs text-slate-500">{client.address}</span>
                        </>
                      ) : null}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                    {client.phone || '—'}
                  </p>
                  <p className="flex items-center gap-2">
                    <User className="h-4 w-4 shrink-0 text-slate-400" />
                    {client.primaryContact || '—'}
                  </p>
                  {client.email ? (
                    <p className="flex items-center gap-2 truncate">
                      <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                      <span className="truncate">{client.email}</span>
                    </p>
                  ) : null}
                </div>
                <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
                  <Building2 className="h-3.5 w-3.5" />
                  First contact {formatDate(client.firstContactDate)}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      <SlideOver
        open={open}
        onOpenChange={setOpen}
        title={editingId ? 'Edit client' : 'New client'}
        description="Directory fields persist to local mock storage"
        footer={
          <>
            {editingId ? (
              <Button variant="outline" size="sm" onClick={handleDelete} className="mr-auto text-rose-700">
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            ) : null}
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave}>
              Save client
            </Button>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Chinese name" className="sm:col-span-2">
            <TextInput
              value={form.chineseName}
              onChange={(e) => setForm((f) => ({ ...f, chineseName: e.target.value }))}
              placeholder="機構中文名稱"
            />
          </Field>
          <Field label="English name" className="sm:col-span-2">
            <TextInput
              value={form.englishName}
              onChange={(e) => setForm((f) => ({ ...f, englishName: e.target.value }))}
              placeholder="Organisation English name"
            />
          </Field>
          <Field label="Client type">
            <TextSelect
              value={form.clientType}
              onChange={(e) =>
                setForm((f) => ({ ...f, clientType: e.target.value as ClientType }))
              }
            >
              {CLIENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </TextSelect>
          </Field>
          <Field label="District">
            <TextInput
              value={form.district}
              onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
              placeholder="e.g. Sha Tin"
            />
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <TextInput
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
            />
          </Field>
          <Field label="General phone">
            <TextInput
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </Field>
          <Field label="Primary contact">
            <TextInput
              value={form.primaryContact}
              onChange={(e) => setForm((f) => ({ ...f, primaryContact: e.target.value }))}
            />
          </Field>
          <Field label="Email">
            <TextInput
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </Field>
          <Field label="Website">
            <TextInput
              value={form.website}
              onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
            />
          </Field>
          <Field label="First contact date" className="sm:col-span-2">
            <TextInput
              type="date"
              value={form.firstContactDate}
              onChange={(e) => setForm((f) => ({ ...f, firstContactDate: e.target.value }))}
            />
          </Field>
        </div>
      </SlideOver>
    </AppShell>
  )
}

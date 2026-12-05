import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AppShell } from '../layout/AppShell'
import { Badge, type BadgeTone } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card, CardBody, CardHeader } from '../ui/Card'
import { Field, TextInput, TextSelect, TextTextarea } from '../ui/Field'
import { SlideOver } from '../ui/SlideOver'
import { useData } from '../../context/DataContext'
import {
  CALENDAR_CATEGORIES,
  type CalendarCategory,
  type CalendarEvent,
  type CalendarKind,
} from '../../types'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const categoryTone: Record<CalendarCategory, BadgeTone> = {
  'Site Visit': 'blue',
  Installation: 'green',
  Training: 'amber',
  Maintenance: 'slate',
  Meeting: 'blue',
  Deadline: 'red',
  Support: 'amber',
  Other: 'slate',
}

function monthLabel(year: number, month: number) {
  return new Date(year, month, 1).toLocaleDateString('en-HK', {
    month: 'long',
    year: 'numeric',
  })
}

function toIsoDate(year: number, month: number, day: number) {
  const m = String(month + 1).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${year}-${m}-${d}`
}

function emptyEvent(kind: CalendarKind, date: string): CalendarEvent {
  return {
    id: 'new',
    title: '',
    date,
    category: kind === 'tech' ? 'Maintenance' : 'Meeting',
    kind,
    clientId: '',
    projectId: '',
    location: '',
    notes: '',
  }
}

export function CalendarWorkspace({
  kind,
  title,
  description,
}: {
  kind: CalendarKind
  title: string
  description: string
}) {
  const {
    calendarEvents,
    clients,
    projects,
    createCalendarEvent,
    upsertCalendarEvent,
    deleteCalendarEvent,
  } = useData()

  const today = new Date()
  const [cursor, setCursor] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  })
  const [selectedDate, setSelectedDate] = useState(
    toIsoDate(today.getFullYear(), today.getMonth(), today.getDate()),
  )
  const [draft, setDraft] = useState<CalendarEvent | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const events = useMemo(
    () => calendarEvents.filter((e) => e.kind === kind),
    [calendarEvents, kind],
  )

  const monthPrefix = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`
  const monthEvents = useMemo(
    () => events.filter((e) => e.date.startsWith(monthPrefix)),
    [events, monthPrefix],
  )

  const categoryBreakdown = useMemo(() => {
    const map = new Map<CalendarCategory, number>()
    for (const cat of CALENDAR_CATEGORIES) map.set(cat, 0)
    for (const e of monthEvents) {
      map.set(e.category, (map.get(e.category) ?? 0) + 1)
    }
    return [...map.entries()]
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
  }, [monthEvents])

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
    for (const e of monthEvents) {
      const list = map.get(e.date) ?? []
      list.push(e)
      map.set(e.date, list)
    }
    return map
  }, [monthEvents])

  const selectedEvents = useMemo(
    () => events.filter((e) => e.date === selectedDate).sort((a, b) => a.title.localeCompare(b.title)),
    [events, selectedDate],
  )

  const grid = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1)
    const startPad = first.getDay()
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate()
    const cells: Array<{ day: number | null; iso: string | null }> = []
    for (let i = 0; i < startPad; i += 1) cells.push({ day: null, iso: null })
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({ day: d, iso: toIsoDate(cursor.year, cursor.month, d) })
    }
    while (cells.length % 7 !== 0) cells.push({ day: null, iso: null })
    return cells
  }, [cursor])

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      const date = new Date(prev.year, prev.month + delta, 1)
      return { year: date.getFullYear(), month: date.getMonth() }
    })
  }

  const openCreate = (date = selectedDate) => {
    setIsCreating(true)
    setDraft(emptyEvent(kind, date))
  }

  const openEdit = (event: CalendarEvent) => {
    setIsCreating(false)
    setDraft({ ...event })
  }

  const closeSlide = (open: boolean) => {
    if (!open) {
      setDraft(null)
      setIsCreating(false)
    }
  }

  const saveEvent = () => {
    if (!draft || !draft.title.trim()) return
    const payload: Omit<CalendarEvent, 'id'> & { id?: string } = {
      title: draft.title.trim(),
      date: draft.date,
      endDate: draft.endDate || undefined,
      category: draft.category,
      kind,
      clientId: draft.clientId || undefined,
      projectId: draft.projectId || undefined,
      location: draft.location || undefined,
      notes: draft.notes || undefined,
    }
    if (isCreating || draft.id === 'new') {
      createCalendarEvent(payload)
    } else {
      upsertCalendarEvent({ ...payload, id: draft.id })
    }
    setDraft(null)
    setIsCreating(false)
  }

  const removeEvent = () => {
    if (!draft || isCreating || draft.id === 'new') return
    if (window.confirm(`Delete event “${draft.title}”?`)) {
      deleteCalendarEvent(draft.id)
      setDraft(null)
    }
  }

  const clientName = (id?: string) =>
    clients.find((c) => c.id === id)?.englishName ?? '—'
  const projectName = (id?: string) =>
    projects.find((p) => p.id === id)?.name ?? '—'

  return (
    <AppShell
      title={title}
      description={description}
      actions={
        <Button size="sm" onClick={() => openCreate()}>
          <Plus className="h-4 w-4" />
          New event
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Events this month
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {monthEvents.length}
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Categories used
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {categoryBreakdown.length}
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Selected day
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {selectedEvents.length} event{selectedEvents.length === 1 ? '' : 's'}
              </p>
            </CardBody>
          </Card>
        </div>

        <div className="grid gap-4 xl:grid-cols-[1fr_280px]">
          <Card>
            <CardHeader
              title={monthLabel(cursor.year, cursor.month)}
              description={`${kind === 'operation' ? 'Operations' : 'Tech'} monthly grid · click a day to inspect`}
              action={
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="sm" className="px-2" onClick={() => shiftMonth(-1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setCursor({
                        year: today.getFullYear(),
                        month: today.getMonth(),
                      })
                    }
                  >
                    Today
                  </Button>
                  <Button variant="outline" size="sm" className="px-2" onClick={() => shiftMonth(1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              }
            />
            <CardBody className="p-3 sm:p-4">
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {WEEKDAYS.map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1">
                {grid.map((cell, idx) => {
                  if (!cell.iso || cell.day === null) {
                    return <div key={`pad-${idx}`} className="min-h-[72px] rounded-md bg-slate-50/60" />
                  }
                  const dayEvents = eventsByDate.get(cell.iso) ?? []
                  const isSelected = cell.iso === selectedDate
                  const isToday = cell.iso === toIsoDate(today.getFullYear(), today.getMonth(), today.getDate())
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => setSelectedDate(cell.iso!)}
                      onDoubleClick={() => openCreate(cell.iso!)}
                      className={`min-h-[72px] rounded-md border p-1.5 text-left transition-colors ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50/70'
                          : 'border-slate-100 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-semibold ${
                            isToday ? 'text-blue-700' : 'text-slate-700'
                          }`}
                        >
                          {cell.day}
                        </span>
                        {dayEvents.length > 0 ? (
                          <span className="rounded-full bg-slate-900 px-1.5 text-[10px] font-medium text-white">
                            {dayEvents.length}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-1 space-y-0.5">
                        {dayEvents.slice(0, 2).map((e) => (
                          <p
                            key={e.id}
                            className="truncate text-[10px] text-slate-600"
                            title={e.title}
                          >
                            {e.title}
                          </p>
                        ))}
                        {dayEvents.length > 2 ? (
                          <p className="text-[10px] text-slate-400">
                            +{dayEvents.length - 2} more
                          </p>
                        ) : null}
                      </div>
                    </button>
                  )
                })}
              </div>
            </CardBody>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader
                title="Category breakdown"
                description="Counts for the visible month"
              />
              <CardBody className="space-y-2">
                {categoryBreakdown.length === 0 ? (
                  <p className="text-sm text-slate-500">No events this month.</p>
                ) : (
                  categoryBreakdown.map(([category, count]) => {
                    const pct = Math.round((count / monthEvents.length) * 100)
                    return (
                      <div key={category}>
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <Badge tone={categoryTone[category]}>{category}</Badge>
                          <span className="text-xs text-slate-500">
                            {count} · {pct}%
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title={selectedDate}
                description="Day agenda"
                action={
                  <Button variant="outline" size="sm" onClick={() => openCreate(selectedDate)}>
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </Button>
                }
              />
              <CardBody className="space-y-2">
                {selectedEvents.length === 0 ? (
                  <p className="text-sm text-slate-500">No events on this day.</p>
                ) : (
                  selectedEvents.map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => openEdit(e)}
                      className="w-full rounded-lg border border-slate-100 px-3 py-2 text-left hover:border-blue-300 hover:bg-blue-50/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-slate-900">{e.title}</p>
                        <Badge tone={categoryTone[e.category]}>{e.category}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {e.location || 'No location'} · {clientName(e.clientId)}
                      </p>
                    </button>
                  ))
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      </div>

      <SlideOver
        open={Boolean(draft)}
        onOpenChange={closeSlide}
        title={isCreating ? 'New calendar event' : draft?.title || 'Edit event'}
        description={`Persists under zero2-crm:app-data · ${kind} calendar`}
        footer={
          <>
            {!isCreating && draft && draft.id !== 'new' ? (
              <Button variant="outline" size="sm" className="mr-auto text-rose-700" onClick={removeEvent}>
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            ) : null}
            <Button variant="outline" size="sm" onClick={() => closeSlide(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={saveEvent}>
              Save event
            </Button>
          </>
        }
      >
        {draft ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title" className="sm:col-span-2">
              <TextInput
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="Event title"
              />
            </Field>
            <Field label="Date">
              <TextInput
                type="date"
                value={draft.date}
                onChange={(e) => setDraft({ ...draft, date: e.target.value })}
              />
            </Field>
            <Field label="End date (optional)">
              <TextInput
                type="date"
                value={draft.endDate ?? ''}
                onChange={(e) => setDraft({ ...draft, endDate: e.target.value })}
              />
            </Field>
            <Field label="Category">
              <TextSelect
                value={draft.category}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    category: e.target.value as CalendarCategory,
                  })
                }
              >
                {CALENDAR_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </TextSelect>
            </Field>
            <Field label="Location">
              <TextInput
                value={draft.location ?? ''}
                onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              />
            </Field>
            <Field label="Client" className="sm:col-span-2">
              <TextSelect
                value={draft.clientId ?? ''}
                onChange={(e) => setDraft({ ...draft, clientId: e.target.value })}
              >
                <option value="">None</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.englishName}
                  </option>
                ))}
              </TextSelect>
            </Field>
            <Field label="Project" className="sm:col-span-2">
              <TextSelect
                value={draft.projectId ?? ''}
                onChange={(e) => setDraft({ ...draft, projectId: e.target.value })}
              >
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </TextSelect>
            </Field>
            <Field label="Notes" className="sm:col-span-2">
              <TextTextarea
                value={draft.notes ?? ''}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              />
            </Field>
            {draft.projectId ? (
              <p className="sm:col-span-2 text-xs text-slate-500">
                Linked project: {projectName(draft.projectId)}
              </p>
            ) : null}
          </div>
        ) : null}
      </SlideOver>
    </AppShell>
  )
}

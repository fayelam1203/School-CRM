import {
  ArrowLeft,
  Building2,
  Clock,
  FileText,
  Globe,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  Users,
} from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { ProjectSlideOver } from '../components/projects/ProjectSlideOver'
import { Badge, stageBadgeTone } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { useData } from '../context/DataContext'
import { formatDate, formatHkd } from '../utils/format'

type DetailTab =
  | 'overview'
  | 'contacts'
  | 'projects'
  | 'activity'
  | 'activity-log'

function FieldCell({
  label,
  children,
  emptyTone = false,
}: {
  label: string
  children: ReactNode
  emptyTone?: boolean
}) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <div
        className={`mt-1 text-sm font-medium ${
          emptyTone ? 'text-amber-700' : 'text-slate-900'
        }`}
      >
        {children}
      </div>
    </div>
  )
}

function displayValue(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '') {
    return <span className="text-amber-700">— (missing)</span>
  }
  return value
}

export function ProjectDetail() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const {
    projects,
    clients,
    quotations,
    invoices,
    calendarEvents,
    upsertProject,
  } = useData()

  const [tab, setTab] = useState<DetailTab>('overview')
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<(typeof projects)[number] | null>(null)

  const project = useMemo(
    () => projects.find((p) => p.id === projectId) ?? null,
    [projects, projectId],
  )

  const client = useMemo(
    () => (project ? clients.find((c) => c.id === project.clientId) : undefined),
    [clients, project],
  )

  const siblingProjects = useMemo(() => {
    if (!project) return []
    return projects.filter(
      (p) => p.clientId === project.clientId && p.id !== project.id,
    )
  }, [projects, project])

  const linkedQuotations = useMemo(
    () => quotations.filter((q) => q.projectId === projectId),
    [quotations, projectId],
  )

  const linkedInvoices = useMemo(
    () => invoices.filter((i) => i.projectId === projectId),
    [invoices, projectId],
  )

  const linkedEvents = useMemo(
    () =>
      calendarEvents
        .filter((e) => e.projectId === projectId || e.clientId === project?.clientId)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [calendarEvents, projectId, project?.clientId],
  )

  const activityLog = useMemo(() => {
    if (!project) return []
    const items: Array<{ at: string; title: string; detail: string }> = []

    items.push({
      at: project.leadDate,
      title: 'Lead created',
      detail: `Source: ${project.leadSource || '—'}`,
    })
    if (project.firstContactDate) {
      items.push({
        at: project.firstContactDate,
        title: 'First contact',
        detail: `PIC ${project.primaryPic}`,
      })
    }
    if (project.tenderMilestones) {
      project.tenderMilestones
        .split(/[·•|;]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((milestone, idx) => {
          items.push({
            at: project.followUpDeadline || project.leadDate,
            title: `Milestone ${idx + 1}`,
            detail: milestone,
          })
        })
    }
    linkedQuotations.forEach((q) => {
      items.push({
        at: q.issueDate,
        title: `Quotation ${q.referenceNo}`,
        detail: `${q.status} · Rev ${q.revision} · ${formatHkd(q.amount)}`,
      })
      q.snapshots.forEach((s) => {
        items.push({
          at: s.snapshotAt.slice(0, 10),
          title: `Quote snapshot rev ${s.revision}`,
          detail: s.note || `${s.status} · ${formatHkd(s.amount)}`,
        })
      })
    })
    linkedInvoices.forEach((inv) => {
      items.push({
        at: inv.issueDate,
        title: `Invoice ${inv.referenceNo}`,
        detail: `${inv.status} · ${formatHkd(inv.amount)} · due ${formatDate(inv.dueDate)}`,
      })
    })

    return items.sort((a, b) => b.at.localeCompare(a.at))
  }, [project, linkedQuotations, linkedInvoices])

  const tabs: Array<{ id: DetailTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'contacts', label: 'Contacts' },
    { id: 'projects', label: 'Projects' },
    { id: 'activity', label: 'Activity' },
    { id: 'activity-log', label: 'Project Activity Log' },
  ]

  const openEdit = () => {
    if (!project) return
    setDraft({ ...project, tenderMilestones: project.tenderMilestones ?? '' })
    setEditing(true)
  }

  const closeEdit = (open: boolean) => {
    if (!open) {
      setEditing(false)
      setDraft(null)
    }
  }

  const saveEdit = () => {
    if (!draft) return
    upsertProject(draft)
    setEditing(false)
    setDraft(null)
  }

  const archiveProject = () => {
    if (!project) return
    const ok = window.confirm(
      `Archive “${project.name}”? It will move to Draft Projects and leave the live pipeline.`,
    )
    if (!ok) return
    upsertProject({ ...project, isDraft: true })
    navigate('/pipeline')
  }

  if (!project) {
    return (
      <AppShell
        title="Project Detail"
        description="Project not found"
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link to="/pipeline">
              <ArrowLeft className="h-4 w-4" />
              Back to Pipeline
            </Link>
          </Button>
        }
      >
        <Card>
          <CardBody className="py-12 text-center text-slate-500">
            No project matches this ID. It may have been removed from mock storage.
          </CardBody>
        </Card>
      </AppShell>
    )
  }

  return (
    <AppShell
      title="Project Detail"
      description="View and manage project information"
      actions={
        <Button variant="outline" size="sm" asChild>
          <Link to="/pipeline">
            <ArrowLeft className="h-4 w-4" />
            Back to Pipeline
          </Link>
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Entity header — matches school-detail density */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {project.name}
              </h2>
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
                {project.currentStage}
              </span>
              {project.isDraft ? (
                <Badge tone="amber">Draft</Badge>
              ) : (
                <Badge tone="blue">Live pipeline</Badge>
              )}
            </div>
            <p className="text-sm text-slate-600">
              {client?.englishName ?? project.clientId}
              {client?.chineseName ? (
                <span className="text-slate-400"> · {client.chineseName}</span>
              ) : null}
            </p>
            <p className="flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {project.district}
              <span className="text-slate-300">·</span>
              <span>PIC {project.primaryPic}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link to="/pipeline">
                <ArrowLeft className="h-4 w-4" />
                Back to Pipeline
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={archiveProject}>
              <Trash2 className="h-4 w-4" />
              Archive
            </Button>
            <Button size="sm" onClick={openEdit}>
              <Pencil className="h-4 w-4" />
              Edit Project
            </Button>
          </div>
        </div>

        {/* Underline tabs */}
        <div className="border-b border-slate-200">
          <nav className="-mb-px flex flex-wrap gap-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                  tab === t.id
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        {tab === 'overview' ? (
          <div className="space-y-4">
            <Card>
              <CardBody>
                <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
                  <FieldCell label="Project name">{project.name}</FieldCell>
                  <FieldCell label="Current stage">
                    <Badge tone={stageBadgeTone(project.currentStage)}>
                      {project.currentStage}
                    </Badge>
                  </FieldCell>
                  <FieldCell label="School / client">
                    {client ? (
                      <span>
                        {client.englishName}
                        {client.chineseName ? (
                          <span className="font-normal text-slate-500">
                            {' '}
                            ({client.chineseName})
                          </span>
                        ) : null}
                      </span>
                    ) : (
                      displayValue(null)
                    )}
                  </FieldCell>
                  <FieldCell label="District">{project.district}</FieldCell>
                  <FieldCell label="Primary PIC">{project.primaryPic}</FieldCell>
                  <FieldCell label="Lead source">
                    {displayValue(project.leadSource)}
                  </FieldCell>
                  <FieldCell label="Expected revenue">
                    {formatHkd(project.expectedRevenueHkd)}
                  </FieldCell>
                  <FieldCell label="QEF type">{project.qefType}</FieldCell>
                  <FieldCell label="QEF amount">
                    {project.qefAmount > 0
                      ? formatHkd(project.qefAmount)
                      : displayValue(null)}
                  </FieldCell>
                  <FieldCell label="Lead date">
                    {formatDate(project.leadDate)}
                  </FieldCell>
                  <FieldCell
                    label="First contact date"
                    emptyTone={!project.firstContactDate}
                  >
                    {project.firstContactDate
                      ? formatDate(project.firstContactDate)
                      : displayValue(null)}
                  </FieldCell>
                  <FieldCell label="Follow-up deadline">
                    {formatDate(project.followUpDeadline)}
                  </FieldCell>
                  <FieldCell label="Project ID">{project.id}</FieldCell>
                  <FieldCell label="Pipeline status">
                    {project.isDraft ? 'Draft' : 'Live'}
                  </FieldCell>
                  <div className="min-w-0 sm:col-span-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Tender milestones
                    </p>
                    <div className="mt-1 text-sm font-medium text-slate-900">
                      <span className="whitespace-pre-wrap font-normal leading-relaxed">
                        {project.tenderMilestones
                          ? project.tenderMilestones
                          : displayValue(null)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Commercial snapshot"
                description="Linked quotations and invoices for this deal"
                action={
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/quotations">View quotations</Link>
                    </Button>
                  </div>
                }
              />
              <CardBody>
                <div className="grid gap-6 sm:grid-cols-3">
                  <FieldCell label="Quotations linked">
                    {linkedQuotations.length}
                  </FieldCell>
                  <FieldCell label="Invoices linked">
                    {linkedInvoices.length}
                  </FieldCell>
                  <FieldCell label="Quote pipeline value">
                    {formatHkd(
                      linkedQuotations.reduce((sum, q) => sum + q.amount, 0),
                    )}
                  </FieldCell>
                </div>
              </CardBody>
            </Card>
          </div>
        ) : null}

        {tab === 'contacts' ? (
          <Card>
            <CardHeader
              title="School / client contacts"
              description="Primary contact details from the linked client record"
            />
            <CardBody>
              {client ? (
                <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
                  <FieldCell label="Chinese name">
                    {displayValue(client.chineseName)}
                  </FieldCell>
                  <FieldCell label="English name">{client.englishName}</FieldCell>
                  <FieldCell label="Client type">{client.clientType}</FieldCell>
                  <FieldCell label="District">{client.district}</FieldCell>
                  <FieldCell label="Address">
                    {displayValue(client.address)}
                  </FieldCell>
                  <FieldCell label="Primary contact">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {displayValue(client.primaryContact)}
                    </span>
                  </FieldCell>
                  <FieldCell label="General phone">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {displayValue(client.phone)}
                    </span>
                  </FieldCell>
                  <FieldCell label="General email">
                    {client.email ? (
                      <a
                        href={`mailto:${client.email}`}
                        className="text-blue-600 hover:underline"
                      >
                        {client.email}
                      </a>
                    ) : (
                      displayValue(null)
                    )}
                  </FieldCell>
                  <FieldCell label="Website">
                    {client.website ? (
                      <a
                        href={client.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-blue-600 hover:underline"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        {client.website}
                      </a>
                    ) : (
                      displayValue(null)
                    )}
                  </FieldCell>
                  <FieldCell label="First contact date">
                    {client.firstContactDate
                      ? formatDate(client.firstContactDate)
                      : displayValue(null)}
                  </FieldCell>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No linked client found for this project.
                </p>
              )}
            </CardBody>
          </Card>
        ) : null}

        {tab === 'projects' ? (
          <Card>
            <CardHeader
              title="Related projects"
              description={
                client
                  ? `Other deals for ${client.englishName}`
                  : 'Sibling deals for the same client'
              }
            />
            <CardBody className="p-0">
              {siblingProjects.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-slate-500">
                  No other projects for this client yet.
                </p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-medium">Project</th>
                      <th className="px-5 py-3 font-medium">Stage</th>
                      <th className="px-5 py-3 font-medium">Revenue</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {siblingProjects.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/80">
                        <td className="px-5 py-3">
                          <Link
                            to={`/pipeline/${p.id}`}
                            className="font-medium text-blue-600 hover:underline"
                          >
                            {p.name}
                          </Link>
                          <p className="text-xs text-slate-500">{p.id}</p>
                        </td>
                        <td className="px-5 py-3">
                          <Badge tone={stageBadgeTone(p.currentStage)}>
                            {p.currentStage}
                          </Badge>
                        </td>
                        <td className="px-5 py-3 font-medium text-slate-800">
                          {formatHkd(p.expectedRevenueHkd)}
                        </td>
                        <td className="px-5 py-3 text-slate-600">
                          {p.isDraft ? 'Draft' : 'Live'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardBody>
          </Card>
        ) : null}

        {tab === 'activity' ? (
          <Card>
            <CardHeader
              title="Calendar activity"
              description="Operation / tech events linked to this project or client"
              action={
                <Button variant="outline" size="sm" asChild>
                  <Link to="/calendar-operation">
                    <Clock className="h-3.5 w-3.5" />
                    Open calendar
                  </Link>
                </Button>
              }
            />
            <CardBody className="space-y-3">
              {linkedEvents.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  No calendar events linked yet.
                </p>
              ) : (
                linkedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/60 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900">{ev.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {ev.category}
                        {ev.location ? ` · ${ev.location}` : ''}
                        {ev.notes ? ` · ${ev.notes}` : ''}
                      </p>
                    </div>
                    <div className="text-right text-sm">
                      <p className="font-medium text-slate-800">
                        {formatDate(ev.date)}
                      </p>
                      <p className="text-xs capitalize text-slate-500">
                        {ev.kind}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardBody>
          </Card>
        ) : null}

        {tab === 'activity-log' ? (
          <Card>
            <CardHeader
              title="Project activity log"
              description="Lead timeline, tender milestones, quotations, and invoices"
            />
            <CardBody className="space-y-0">
              {activityLog.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  No activity logged for this project.
                </p>
              ) : (
                <ol className="relative space-y-0 border-l border-slate-200 ml-2">
                  {activityLog.map((item, idx) => (
                    <li key={`${item.at}-${item.title}-${idx}`} className="relative pb-6 pl-6 last:pb-0">
                      <span className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-white bg-blue-600 ring-1 ring-slate-200" />
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        {formatDate(item.at)}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-600">{item.detail}</p>
                    </li>
                  ))}
                </ol>
              )}
            </CardBody>
          </Card>
        ) : null}

        {/* Quick context strip when overview */}
        {tab === 'overview' ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <Card>
              <CardBody className="flex items-start gap-3 py-4">
                <Building2 className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Client type
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-900">
                    {client?.clientType ?? '—'}
                  </p>
                </div>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="flex items-start gap-3 py-4">
                <FileText className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    QEF profile
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-900">
                    {project.qefType}
                    {project.qefAmount > 0
                      ? ` · ${formatHkd(project.qefAmount)}`
                      : ''}
                  </p>
                </div>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="flex items-start gap-3 py-4">
                <Clock className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Follow-up
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-900">
                    {formatDate(project.followUpDeadline)}
                  </p>
                </div>
              </CardBody>
            </Card>
          </div>
        ) : null}
      </div>

      <ProjectSlideOver
        draft={draft}
        setDraft={setDraft}
        clients={clients}
        open={editing}
        onOpenChange={closeEdit}
        onSave={saveEdit}
        description="Edit project fields — changes persist to local mock storage"
      />
    </AppShell>
  )
}

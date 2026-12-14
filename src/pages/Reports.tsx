import { CalendarDays, ChartPie, Download, LineChart, TrendingUp, Users } from 'lucide-react'
import type { ComponentType, KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { Card, CardBody } from '../components/ui/Card'

type ReportCard = {
  title: string
  description: string
  to: string
  icon: ComponentType<{ className?: string }>
  iconClass: string
}

const REPORT_CARDS: ReportCard[] = [
  {
    title: 'Weekly Activity',
    description: 'Every activity, stage change, task and QEF milestone grouped Monday to Friday.',
    to: '/reports/weekly',
    icon: CalendarDays,
    iconClass: 'bg-blue-50 text-blue-700 ring-blue-600/10',
  },
  {
    title: 'Monthly Pipeline Movement',
    description: 'Stage-to-stage movement, QEF milestones and net active change by month.',
    to: '/reports/monthly',
    icon: TrendingUp,
    iconClass: 'bg-sky-50 text-sky-700 ring-slate-200',
  },
  {
    title: 'Sales PIC Performance',
    description: 'Sales activity, pipeline value and commercial results by Primary PIC.',
    to: '/reports/sales',
    icon: Users,
    iconClass: 'bg-emerald-50 text-emerald-700 ring-slate-200',
  },
  {
    title: 'Export Report',
    description:
      'Download filtered CRM records (Projects, Schools, Contacts, Activities, Tasks, Stage History) as CSV.',
    to: '/reports/export',
    icon: Download,
    iconClass: 'bg-slate-100 text-slate-700 ring-slate-200',
  },
  {
    title: 'Lead Source Performance',
    description:
      '銷售線索來源分析 — Project distribution by Lead Source, ZERO2 Event and External Partner performance, and Lead Source data completeness.',
    to: '/reports/lead-source',
    icon: ChartPie,
    iconClass: 'bg-sky-50 text-sky-700 ring-slate-200',
  },
  {
    title: 'Cashflow Forecast',
    description: 'Expected deposits, scheduled payments, invoiced A/R and actual receipts by month.',
    to: '/cashflow-forecast',
    icon: LineChart,
    iconClass: 'bg-amber-50 text-amber-700 ring-slate-200',
  },
]

function ReportHubCard({ card }: { card: ReportCard }) {
  const navigate = useNavigate()
  const Icon = card.icon

  const open = () => navigate(card.to)
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      open()
    }
  }

  return (
    <Card
      className="group h-full cursor-pointer transition hover:border-slate-300 hover:shadow-md"
      // keyboard access for the whole card, matching the hub
    >
      <div
        role="link"
        tabIndex={0}
        onClick={open}
        onKeyDown={onKeyDown}
        className="h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/35"
      >
        <CardBody className="flex h-full flex-col p-5">
          <div className="mt-8 flex items-center gap-3.5">
            <div
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ring-1 ring-inset transition-transform group-hover:scale-[1.04] ${card.iconClass}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold leading-snug text-slate-900">{card.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{card.description}</p>
            </div>
          </div>
          <div className="mt-auto flex justify-end pt-5">
            <Button asChild size="sm">
              <Link to={card.to} onClick={(event) => event.stopPropagation()}>
                Open
              </Link>
            </Button>
          </div>
        </CardBody>
      </div>
    </Card>
  )
}

export function Reports() {
  return (
    <AppShell title="Reports" description="Management reporting and exports." actions={<span />}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {REPORT_CARDS.map((card) => (
          <ReportHubCard key={card.title} card={card} />
        ))}
      </div>
    </AppShell>
  )
}

import {
  Banknote,
  CalendarDays,
  Download,
  FileBarChart,
  LineChart,
  Sparkles,
  Users,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { Card, CardBody } from '../components/ui/Card'

type ReportCard = {
  title: string
  description: string
  to: string
  icon: ComponentType<{ className?: string }>
}

const REPORT_CARDS: ReportCard[] = [
  {
    title: 'Weekly Activity',
    description: 'Week range, PIC filter, events by day, and projects created this week.',
    to: '/reports/weekly',
    icon: CalendarDays,
  },
  {
    title: 'Monthly Pipeline Movement',
    description: 'Month KPIs, stage summary, and milestone lists for new leads and QEF movement.',
    to: '/reports/monthly',
    icon: FileBarChart,
  },
  {
    title: 'Sales PIC Performance',
    description: 'Live deals, wins, and pipeline value by primary person-in-charge.',
    to: '/reports/pic',
    icon: Users,
  },
  {
    title: 'Export Report',
    description: 'Download pipeline, weekly, monthly, and lead-source CSVs for sharing.',
    to: '/reports/export',
    icon: Download,
  },
  {
    title: 'Lead Source Performance',
    description: 'Lead volume, conversion, and pipeline value by source channel.',
    to: '/reports/lead-source',
    icon: LineChart,
  },
  {
    title: 'Cashflow Forecast',
    description: 'Rolling cash projection from quotations, deposits, and operating assumptions.',
    to: '/cashflow-forecast',
    icon: Banknote,
  },
  {
    title: 'Cash Flow Forecast Based on QEF Submission',
    description: 'QEF-linked cash timing after submission, approval lag, and conversion.',
    to: '/qef-cashflow-forecast',
    icon: Sparkles,
  },
]

export function Reports() {
  return (
    <AppShell
      title="Reports"
      description="Open a report to review weekly activity, pipeline movement, and forecasts."
      actions={<span />}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {REPORT_CARDS.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title} className="flex flex-col">
              <CardBody className="flex flex-1 flex-col gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-slate-900">{card.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{card.description}</p>
                </div>
                <Button asChild size="sm" className="w-fit">
                  <Link to={card.to}>Open</Link>
                </Button>
              </CardBody>
            </Card>
          )
        })}
      </div>
    </AppShell>
  )
}

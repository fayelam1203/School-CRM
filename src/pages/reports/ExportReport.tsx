import { Download } from 'lucide-react'
import { useState } from 'react'
import { ReportsBackLink } from '../../components/reports/ReportsBackLink'
import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Field, TextSelect } from '../../components/ui/Field'
import { LEAD_SOURCE_ROWS, NOV_2026_STAGE_ROWS, PIC_SCORECARD, WEEK_PROJECTS } from '../../data/reportMock'
import { exportToCsv } from '../../utils/csv'

const REPORT_TYPES = [
  'Monthly pipeline movement',
  'Weekly activity',
  'Sales PIC performance',
  'Lead source performance',
] as const

export function ExportReport() {
  const [reportType, setReportType] = useState<(typeof REPORT_TYPES)[number]>(REPORT_TYPES[0])
  const [status, setStatus] = useState('')

  const download = () => {
    if (reportType === 'Monthly pipeline movement') {
      exportToCsv(
        'monthly-pipeline-nov-2026.csv',
        ['Stage', 'Count', 'Expected', 'QEF', 'Confirmed'],
        NOV_2026_STAGE_ROWS.map((r) => [r.stage, r.count, r.expected, r.qef, r.confirmed]),
      )
    } else if (reportType === 'Weekly activity') {
      exportToCsv(
        'weekly-activity.csv',
        ['Project', 'School', 'PIC', 'Lead date', 'Expected'],
        WEEK_PROJECTS.map((p) => [p.title, p.school, p.pic, p.date, p.expectedHkd]),
      )
    } else if (reportType === 'Sales PIC performance') {
      exportToCsv(
        'sales-pic-performance.csv',
        ['PIC', 'Live', 'Created', 'Won', 'Events', 'Pipeline'],
        PIC_SCORECARD.map((r) => [r.pic, r.live, r.created, r.won, r.events, r.pipelineHkd]),
      )
    } else {
      exportToCsv(
        'lead-source-performance.csv',
        ['Source', 'Leads', 'Converted', 'Pipeline'],
        LEAD_SOURCE_ROWS.map((r) => [r.source, r.leads, r.converted, r.pipelineHkd]),
      )
    }
    setStatus(`Downloaded ${reportType} CSV.`)
  }

  return (
    <AppShell
      title="Export Report"
      description="Choose a report and download a CSV for sharing."
      actions={<span />}
    >
      <div className="space-y-5">
        <ReportsBackLink />
        <Card className="max-w-xl">
          <CardHeader title="Export options" description="Column pickers can stay simple; CSV is the export format." />
          <CardBody className="space-y-4">
            <Field label="Report">
              <TextSelect
                value={reportType}
                onChange={(e) => setReportType(e.target.value as (typeof REPORT_TYPES)[number])}
              >
                {REPORT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </TextSelect>
            </Field>
            <Button onClick={download}>
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            {status ? <p className="text-sm text-slate-600">{status}</p> : null}
          </CardBody>
        </Card>
      </div>
    </AppShell>
  )
}

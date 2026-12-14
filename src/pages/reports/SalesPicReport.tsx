import { ReportsBackLink } from '../../components/reports/ReportsBackLink'
import { AppShell } from '../../components/layout/AppShell'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { PIC_SCORECARD } from '../../data/reportMock'
import { formatHkd } from '../../utils/format'

export function SalesPicReport() {
  return (
    <AppShell
      title="Sales PIC Performance"
      description="Live deals, wins, events, and pipeline value by primary PIC."
      actions={<span />}
    >
      <div className="space-y-5">
        <ReportsBackLink />
        <Card>
          <CardHeader title="PIC scorecard" description="Mock activity for the current period" />
          <CardBody className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2 font-medium">PIC</th>
                  <th className="px-4 py-2 font-medium">Live</th>
                  <th className="px-4 py-2 font-medium">Created</th>
                  <th className="px-4 py-2 font-medium">Won</th>
                  <th className="px-4 py-2 font-medium">Events</th>
                  <th className="px-4 py-2 font-medium">Pipeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PIC_SCORECARD.map((row) => (
                  <tr key={row.pic}>
                    <td className="px-4 py-2 font-medium text-slate-900">{row.pic}</td>
                    <td className="px-4 py-2 text-slate-600">{row.live}</td>
                    <td className="px-4 py-2 text-slate-600">{row.created}</td>
                    <td className="px-4 py-2 text-slate-600">{row.won}</td>
                    <td className="px-4 py-2 text-slate-600">{row.events}</td>
                    <td className="px-4 py-2 font-medium text-slate-800">
                      {formatHkd(row.pipelineHkd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardBody>
        </Card>
      </div>
    </AppShell>
  )
}

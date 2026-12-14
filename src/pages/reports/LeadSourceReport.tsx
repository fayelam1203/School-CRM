import { ReportsBackLink } from '../../components/reports/ReportsBackLink'
import { AppShell } from '../../components/layout/AppShell'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { LEAD_SOURCE_ROWS } from '../../data/reportMock'
import { formatHkd } from '../../utils/format'

export function LeadSourceReport() {
  return (
    <AppShell
      title="Lead Source Performance"
      description="Lead volume, conversion, and pipeline value by source."
      actions={<span />}
    >
      <div className="space-y-5">
        <ReportsBackLink />
        <Card>
          <CardHeader title="Lead sources" description="Mock performance across current pipeline" />
          <CardBody className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Source</th>
                  <th className="px-4 py-2 font-medium">Leads</th>
                  <th className="px-4 py-2 font-medium">Converted</th>
                  <th className="px-4 py-2 font-medium">Pipeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {LEAD_SOURCE_ROWS.map((row) => (
                  <tr key={row.source}>
                    <td className="px-4 py-2 font-medium text-slate-900">{row.source}</td>
                    <td className="px-4 py-2 text-slate-600">{row.leads}</td>
                    <td className="px-4 py-2 text-slate-600">{row.converted}</td>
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

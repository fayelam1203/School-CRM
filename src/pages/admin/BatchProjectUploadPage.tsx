import { useRef } from 'react'
import { Download, Upload } from 'lucide-react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody } from '../../components/ui/Card'
import { formatBatchImportWhen } from '../../data/batchProjectImport'
import { useAdmin } from '../../context/AdminContext'

export function BatchProjectUploadPage() {
  const { batchProjectImports, rollbackBatchProjectImport } = useAdmin()
  const fileInputRef = useRef<HTMLInputElement>(null)

  return (
    <AdminSubpage
      shellTitle="Batch Project Upload"
      title="Batch Project upload"
      description="Bulk-import projects from an Excel or CSV file with validation and preview."
    >
      <div className="space-y-4">
        <Card>
          <CardBody className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">1. Download the template</h3>
            <CardDescription />
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" type="button">
                <Download className="h-4 w-4" />
                Excel template (Instructions + Reference)
              </Button>
              <Button variant="outline" size="sm" type="button">
                <Download className="h-4 w-4" />
                CSV template
              </Button>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">2. Upload your file for preview</h3>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={() => window.alert('Preview would run here — demo only.')}
            />
            <Button size="sm" type="button" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4" />
              Choose file
            </Button>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Recent import batches</h3>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-3">When</th>
                    <th className="px-3 py-3">File</th>
                    <th className="px-3 py-3">By</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Rows</th>
                    <th className="px-3 py-3">Progress</th>
                    <th className="px-3 py-3">Created</th>
                    <th className="px-3 py-3">Errors</th>
                    <th className="px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {batchProjectImports.map((batch) => (
                    <tr key={batch.id}>
                      <td className="px-3 py-2.5 text-slate-600">{formatBatchImportWhen(batch.importedAt)}</td>
                      <td className="px-3 py-2.5 text-slate-900">{batch.fileName}</td>
                      <td className="px-3 py-2.5 text-slate-600">{batch.importedBy}</td>
                      <td className="px-3 py-2.5">
                        <Badge tone={batch.status === 'completed' ? 'green' : 'slate'}>
                          {batch.status}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{batch.rowCount}</td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {batch.progressDone}/{batch.progressTotal}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{batch.createdCount}</td>
                      <td className="px-3 py-2.5 text-slate-600">{batch.errorCount}</td>
                      <td className="px-3 py-2.5 text-right">
                        {batch.status === 'completed' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            type="button"
                            onClick={() => rollbackBatchProjectImport(batch.id)}
                          >
                            Roll back
                          </Button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </div>
    </AdminSubpage>
  )
}

function CardDescription() {
  return (
    <p className="text-xs text-slate-500">
      Required columns: Project Name, School Name, Primary PIC (Email), Current Stage, Lead Date,
      First Contact Date, Latest Action, Next Step, Follow-up Deadline, Expected Revenue (HKD), QEF
      Type, Start Academic Year, Tender Required. All other columns are optional. Sales can complete
      the file offline; only Admins run the import.
    </p>
  )
}
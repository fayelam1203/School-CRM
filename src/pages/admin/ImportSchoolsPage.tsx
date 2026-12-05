import { Download, Upload } from 'lucide-react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Button } from '../../components/ui/Button'
import { Card, CardBody } from '../../components/ui/Card'

export function ImportSchoolsPage() {
  return (
    <AdminSubpage
      shellTitle="Import Schools"
      title="Import Schools"
      description="Admin-only bulk importer. Files are parsed in the browser and validated server-side — nothing is uploaded to storage."
      backLabel="Back"
    >
      <div className="space-y-4">
        <Card>
          <CardBody className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">1. Download the template</h3>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4" />
                Excel template (with instructions)
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4" />
                CSV template
              </Button>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">2. Upload your file for preview</h3>
            <Button
              size="sm"
              onClick={() => window.alert('File picker mocked — preview would appear here.')}
            >
              <Upload className="h-4 w-4" />
              Choose file
            </Button>
            <p className="text-xs text-slate-500">
              Accepts .xlsx or .csv. The file is parsed in your browser and never stored on the server.
            </p>
          </CardBody>
        </Card>
      </div>
    </AdminSubpage>
  )
}

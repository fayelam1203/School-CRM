import { Download, Upload } from 'lucide-react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Button } from '../../components/ui/Button'
import { Card, CardBody } from '../../components/ui/Card'

export function BatchProjectUploadPage() {
  return (
    <AdminSubpage
      shellTitle="Batch Project Upload"
      title="Batch Project Upload 批量匯入項目"
      description="Bulk-import Projects from an Excel or CSV file with full validation and preview."
    >
      <div className="space-y-4">
        <Card>
          <CardBody className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">1. Download the project template</h3>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4" />
                Excel template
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
            <h3 className="text-sm font-semibold text-slate-900">2. Upload for validation preview</h3>
            <Button size="sm" onClick={() => window.alert('Batch upload preview (mock)')}>
              <Upload className="h-4 w-4" />
              Choose file
            </Button>
            <p className="text-xs text-slate-500">
              Rows are validated for required stage, district, PIC and school links before commit.
            </p>
          </CardBody>
        </Card>
      </div>
    </AdminSubpage>
  )
}

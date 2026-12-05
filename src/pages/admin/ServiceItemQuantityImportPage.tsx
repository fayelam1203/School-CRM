import { Download, Upload } from 'lucide-react'
import { AdminSubpage } from '../../components/admin/AdminSubpage'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'

export function ServiceItemQuantityImportPage() {
  return (
    <AdminSubpage
      shellTitle="Service Item Quantity Import"
      title="Service Item Quantity Import 服務項目數量匯入"
      description="Download a wide-matrix quantity template for selected Projects, then upload it with preview, audit trail and rollback."
      actions={
        <Button size="sm" onClick={() => window.alert('Generate matrix (mock)')}>
          <Download className="h-4 w-4" />
          Download matrix
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="1. Select projects" description="Choose live projects to include in the quantity matrix." />
          <CardBody className="space-y-2 text-sm text-slate-600">
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded border-slate-300" />
              LL+ Kowloon Tong Pilot
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded border-slate-300" />
              STEM Pack — Sha Tin
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded border-slate-300" />
              Teacher Workshop — Tuen Mun
            </label>
            <Badge tone="slate">3 projects available (mock)</Badge>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="2. Upload filled matrix" description="Preview, audit trail and rollback are mocked locally." />
          <CardBody className="space-y-3">
            <Button
              size="sm"
              onClick={() => window.alert('Upload preview mocked')}
            >
              <Upload className="h-4 w-4" />
              Upload for preview
            </Button>
            <p className="text-xs text-slate-500">
              Accepts .xlsx wide-matrix exports. Validation messages would appear in a preview table.
            </p>
          </CardBody>
        </Card>
      </div>
    </AdminSubpage>
  )
}

import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { useData } from '../context/DataContext'

export function Admin() {
  const { resetToSeed, projects, clients, quotations, invoices } = useData()

  return (
    <AppShell
      title="Admin"
      description="System control, seed data, and settings"
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Mock data store"
            description="localStorage-backed app data (zero2-crm:app-data)"
          />
          <CardBody className="space-y-4">
            <ul className="space-y-2 text-sm text-slate-600">
              <li>Clients: {clients.length}</li>
              <li>Projects: {projects.length}</li>
              <li>Quotations: {quotations.length}</li>
              <li>Invoices: {invoices.length}</li>
            </ul>
            <Button
              variant="outline"
              onClick={() => {
                if (window.confirm('Reset all CRM data to the seed mock dataset?')) {
                  resetToSeed()
                }
              }}
            >
              Reset to seed data
            </Button>
          </CardBody>
        </Card>
        <Card>
          <CardHeader
            title="Settings"
            description="Placeholder for roles, lookups, and integrations"
          />
          <CardBody>
            <p className="text-sm text-slate-500">
              User roles, district lookups, stage configuration, and webhook settings will live here.
            </p>
          </CardBody>
        </Card>
      </div>
    </AppShell>
  )
}

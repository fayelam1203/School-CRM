import { Construction } from 'lucide-react'
import { AppShell } from './AppShell'
import { Card, CardBody } from '../ui/Card'

export function PageStub({
  title,
  description,
  moduleHint,
}: {
  title: string
  description: string
  moduleHint: string
}) {
  return (
    <AppShell title={title} description={description}>
      <Card>
        <CardBody className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <div className="rounded-full bg-slate-100 p-3 text-slate-500">
            <Construction className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{title} — coming next</p>
            <p className="mt-1 max-w-md text-sm text-slate-500">{moduleHint}</p>
          </div>
        </CardBody>
      </Card>
    </AppShell>
  )
}

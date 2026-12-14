import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ReportsBackLink() {
  return (
    <Link
      to="/reports"
      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-blue-600"
    >
      <ArrowLeft className="h-4 w-4" />
      Back to Reports
    </Link>
  )
}

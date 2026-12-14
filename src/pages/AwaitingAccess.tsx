import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { loadSession, saveSession } from '../data/userAccess'

export function AwaitingAccessPage() {
  const session = loadSession()

  return (
    <div className="flex min-h-full items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Awaiting role</h1>
        <p className="mt-2 text-sm text-slate-600">
          {session?.email ?? 'This account'} is signed in. CRM data stays locked until an admin
          assigns a role and permissions, including edit access if needed.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              saveSession(null)
              window.location.assign('/login')
            }}
          >
            Sign out
          </Button>
          <Button asChild>
            <Link to="/admin/users">Back to Users</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

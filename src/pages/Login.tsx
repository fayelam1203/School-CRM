import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Field, TextInput } from '../components/ui/Field'
import { useAuth } from '../context/AuthContext'
import { DEMO_SEED_PASSWORD } from '../data/userAccess'

export function LoginPage() {
  const { session, currentUser, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (session && currentUser) {
    return <Navigate to={currentUser.roleId ? '/' : '/awaiting-access'} replace />
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const result = signIn(username, password)
    if (!result.ok) {
      setError(result.error)
      return
    }
    const from = (location.state as { from?: string } | null)?.from
    if (!result.user.roleId) {
      navigate('/awaiting-access', { replace: true })
      return
    }
    navigate(from && from !== '/login' ? from : '/', { replace: true })
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-slate-100 p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">ZERO2 CRM</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500">
          Use your work email as the login username, then enter the password set by an admin.
        </p>
        <div className="mt-5 space-y-3">
          <Field label="Login username (email)">
            <TextInput
              type="email"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="name@zero2.hk"
              aria-label="Login username"
            />
          </Field>
          <Field label="Password">
            <TextInput
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label="Password"
            />
          </Field>
          {error ? <p className="text-xs text-rose-600">{error}</p> : null}
          <Button type="submit" className="w-full">
            Sign in
          </Button>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Demo admin: leo.ng@zero2.hk / {DEMO_SEED_PASSWORD}
        </p>
      </form>
    </div>
  )
}

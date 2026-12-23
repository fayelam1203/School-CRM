import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Field, TextInput } from '../components/ui/Field'
import { useAuth } from '../context/AuthContext'

interface LoginLocationState {
  from?: string
  signedUpEmail?: string
  notice?: string
}

export function LoginPage() {
  const { session, currentUser, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state as LoginLocationState | null) ?? {}
  const [username, setUsername] = useState(state.signedUpEmail ?? '')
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
    if (!result.user.roleId) {
      navigate('/awaiting-access', { replace: true })
      return
    }
    navigate(state.from && state.from !== '/login' ? state.from : '/', { replace: true })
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
          New here? Sign up with your email, then sign in. You can use a personal or work address.
        </p>
        {state.notice ? (
          <p className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {state.notice}
          </p>
        ) : null}
        <div className="mt-5 space-y-3">
          <Field label="Email">
            <TextInput
              type="email"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="you@email.com"
              aria-label="Email"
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
        <p className="mt-4 text-sm text-slate-600">
          Need an account?{' '}
          <Link className="font-medium text-blue-600 hover:underline" to="/signup">
            Sign up
          </Link>
        </p>
      </form>
    </div>
  )
}

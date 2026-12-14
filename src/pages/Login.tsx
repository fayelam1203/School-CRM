import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Field, TextInput } from '../components/ui/Field'
import { useAdmin } from '../context/AdminContext'
import { findUserByLogin, saveSession } from '../data/userAccess'

export function LoginPage() {
  const { users, upsertUser } = useAdmin()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const user = findUserByLogin(users, username)
    if (!user || user.password !== password) {
      setError('Email or password is incorrect.')
      return
    }
    if (user.status === 'disabled') {
      setError('This account is disabled.')
      return
    }

    const signedIn = {
      ...user,
      status: user.status === 'invited' ? ('active' as const) : user.status,
      lastActive: new Date().toISOString(),
    }
    upsertUser(signedIn)
    saveSession({ userId: signedIn.id, email: signedIn.email })
    navigate(signedIn.roleId ? '/' : '/awaiting-access')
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
          Use the invited work email as the login username, then enter the password set by an admin.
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
          Demo sign-in uses the local Users list. Return to{' '}
          <Link className="font-medium text-blue-600 hover:underline" to="/admin/users">
            Users
          </Link>
          .
        </p>
      </form>
    </div>
  )
}

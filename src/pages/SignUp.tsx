import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Field, TextInput } from '../components/ui/Field'
import { useAuth } from '../context/AuthContext'

export function SignUpPage() {
  const { session, currentUser, signUp } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  if (session && currentUser) {
    return <Navigate to={currentUser.roleId ? '/' : '/awaiting-access'} replace />
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    const result = await signUp({ name, email, password })
    if (!result.ok) {
      setError(result.error)
      return
    }
    navigate('/login', {
      replace: true,
      state: {
        signedUpEmail: result.email,
        notice:
          'Account created. Sign in with your email and password. CRM data stays locked until an admin assigns your role.',
      },
    })
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-slate-100 p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">ZERO2 CRM</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">Sign up</h1>
        <p className="mt-1 text-sm text-slate-500">
          Create an account with your email and a password. Personal addresses are fine. After you
          sign in, an admin still needs to assign your role before CRM data unlocks.
        </p>
        <div className="mt-5 space-y-3">
          <Field label="Full name">
            <TextInput
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Priya Wong"
              aria-label="Full name"
              autoComplete="name"
            />
          </Field>
          <Field label="Email">
            <TextInput
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              aria-label="Email"
            />
          </Field>
          <Field label="Password">
            <TextInput
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label="Password"
            />
          </Field>
          <Field label="Confirm password">
            <TextInput
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              aria-label="Confirm password"
            />
          </Field>
          {error ? <p className="text-xs text-rose-600">{error}</p> : null}
          <Button type="submit" className="w-full">
            Sign up
          </Button>
        </div>
        <p className="mt-4 text-sm text-slate-600">
          Already have an account?{' '}
          <Link className="font-medium text-blue-600 hover:underline" to="/login">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  )
}

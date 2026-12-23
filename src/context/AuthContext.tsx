import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useAdmin } from './AdminContext'
import type { AdminUser } from '../data/adminMock'
import {
  defaultAccessForRole,
  findUserByLogin,
  isValidWorkEmail,
  loadSession,
  saveSession,
  shortIdFrom,
  type CrmSession,
} from '../data/userAccess'
import { notifyAdminOfSignup } from '../lib/notifySignup'

interface AuthContextValue {
  session: CrmSession | null
  currentUser: AdminUser | null
  signIn: (username: string, password: string) => { ok: true; user: AdminUser } | { ok: false; error: string }
  signUp: (input: {
    name: string
    email: string
    password: string
  }) => Promise<{ ok: true; email: string } | { ok: false; error: string }>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { users, upsertUser } = useAdmin()
  const [session, setSession] = useState<CrmSession | null>(() => loadSession())

  const currentUser = useMemo(() => {
    if (!session) return null
    return users.find((user) => user.id === session.userId) ?? null
  }, [session, users])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      currentUser,
      signIn: (username, password) => {
        const user = findUserByLogin(users, username)
        if (!user || user.password !== password) {
          return { ok: false, error: 'Email or password is incorrect.' }
        }
        if (user.status === 'disabled') {
          return { ok: false, error: 'This account is disabled.' }
        }
        const signedIn = {
          ...user,
          status: user.status === 'invited' ? ('active' as const) : user.status,
          lastActive: new Date().toISOString(),
        }
        upsertUser(signedIn)
        const nextSession = { userId: signedIn.id, email: signedIn.email }
        saveSession(nextSession)
        setSession(nextSession)
        return { ok: true, user: signedIn }
      },
      signUp: async ({ name, email, password }) => {
        const trimmedName = name.trim()
        const normalizedEmail = email.trim().toLowerCase()
        if (!trimmedName) return { ok: false, error: 'Enter your name.' }
        if (!isValidWorkEmail(normalizedEmail)) {
          return { ok: false, error: 'Enter a valid email address.' }
        }
        if (password.length < 8) {
          return { ok: false, error: 'Choose a password of at least 8 characters.' }
        }
        if (findUserByLogin(users, normalizedEmail)) {
          return { ok: false, error: 'That email already has an account. Sign in instead.' }
        }
        upsertUser({
          id: `u-signup-${Date.now()}`,
          name: trimmedName,
          email: normalizedEmail,
          jobTitle: '—',
          roleId: null,
          status: 'invited',
          lastActive: null,
          shortId: shortIdFrom(normalizedEmail),
          loginUsername: normalizedEmail,
          password,
          access: defaultAccessForRole(null),
        })
        // Fire-and-forget: signup must succeed even if the inbox notify fails.
        void notifyAdminOfSignup({ name: trimmedName, email: normalizedEmail })
        return { ok: true, email: normalizedEmail }
      },
      signOut: () => {
        saveSession(null)
        setSession(null)
      },
    }),
    [session, currentUser, users, upsertUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

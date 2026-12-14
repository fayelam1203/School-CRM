import type { AdminRoleId, AdminUser, UserAccess } from './adminMock'
import { loadFromStorage, saveToStorage } from '../utils/storage'

export const DEMO_SEED_PASSWORD = 'Zero2Demo1'
export const SESSION_STORAGE_KEY = 'crm-session'

export interface CrmSession {
  userId: string
  email: string
}

export function defaultAccessForRole(roleId: AdminRoleId | null): UserAccess {
  if (roleId === 'admin') {
    return { canView: true, canEdit: true, canExport: true, canManageUsers: true }
  }
  if (roleId === 'management') {
    return { canView: true, canEdit: true, canExport: true, canManageUsers: false }
  }
  if (roleId === 'sales' || roleId === 'accounts' || roleId === 'operations') {
    return {
      canView: true,
      canEdit: true,
      canExport: roleId === 'accounts',
      canManageUsers: false,
    }
  }
  if (roleId === 'read_only') {
    return { canView: true, canEdit: false, canExport: false, canManageUsers: false }
  }
  return { canView: false, canEdit: false, canExport: false, canManageUsers: false }
}

export function normalizeAdminUser(user: AdminUser): AdminUser {
  const email = user.email.trim().toLowerCase()
  return {
    ...user,
    email,
    loginUsername: email,
    password: user.password || DEMO_SEED_PASSWORD,
    access: user.access ?? defaultAccessForRole(user.roleId),
  }
}

export function loadSession(): CrmSession | null {
  return loadFromStorage<CrmSession | null>(SESSION_STORAGE_KEY, null)
}

export function saveSession(session: CrmSession | null) {
  if (!session) {
    localStorage.removeItem(`zero2-crm:${SESSION_STORAGE_KEY}`)
    return
  }
  saveToStorage(SESSION_STORAGE_KEY, session)
}

export function findUserByLogin(users: AdminUser[], username: string) {
  const q = username.trim().toLowerCase()
  return users.find(
    (user) => user.loginUsername.toLowerCase() === q || user.email.toLowerCase() === q,
  )
}

export function isValidWorkEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function shortIdFrom(value: string) {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0
  }
  return hash.toString(16).padStart(8, '0').slice(0, 8)
}

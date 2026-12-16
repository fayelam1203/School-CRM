import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  ADMIN_STORAGE_KEY,
  createSeedAdminStore,
  type AdminStore,
  type AdminUser,
  type AdminEvent,
  type PartnerAccount,
  type ServiceItem,
} from '../data/adminMock'
import { normalizeAdminUser } from '../data/userAccess'
import { loadFromStorage, saveToStorage } from '../utils/storage'

interface AdminContextValue extends AdminStore {
  resetAdminSeed: () => void
  upsertUser: (user: AdminUser) => void
  upsertEvent: (event: AdminEvent) => void
  archiveEvent: (id: string) => void
  upsertPartner: (partner: PartnerAccount) => void
  upsertServiceItem: (item: ServiceItem) => void
  setTermsActive: (id: string, active: boolean) => void
}

const AdminContext = createContext<AdminContextValue | null>(null)

function persist(store: AdminStore) {
  saveToStorage(ADMIN_STORAGE_KEY, store)
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<AdminStore>(() => {
    const existing = loadFromStorage<AdminStore | null>(ADMIN_STORAGE_KEY, null)
    if (existing?.users?.length) {
      const normalized = { ...existing, users: existing.users.map(normalizeAdminUser) }
      persist(normalized)
      return normalized
    }
    const seeded = createSeedAdminStore()
    persist(seeded)
    return seeded
  })

  const update = (recipe: (prev: AdminStore) => AdminStore) => {
    setStore((prev) => {
      const next = recipe(prev)
      persist(next)
      return next
    })
  }

  const value = useMemo<AdminContextValue>(
    () => ({
      ...store,
      resetAdminSeed: () => {
        const seeded = createSeedAdminStore()
        persist(seeded)
        setStore(seeded)
      },
      upsertUser: (user) =>
        update((prev) => {
          const nextUser = normalizeAdminUser(user)
          const idx = prev.users.findIndex((u) => u.id === nextUser.id)
          const users = [...prev.users]
          if (idx >= 0) users[idx] = nextUser
          else users.push(nextUser)
          return { ...prev, users }
        }),
      upsertEvent: (event) =>
        update((prev) => {
          const idx = prev.events.findIndex((e) => e.id === event.id)
          const events = [...prev.events]
          if (idx >= 0) events[idx] = event
          else events.push(event)
          return { ...prev, events }
        }),
      archiveEvent: (id) =>
        update((prev) => ({
          ...prev,
          events: prev.events.map((e) =>
            e.id === id ? { ...e, status: 'Archived' as const } : e,
          ),
        })),
      upsertPartner: (partner) =>
        update((prev) => {
          const idx = prev.partners.findIndex((p) => p.id === partner.id)
          const partners = [...prev.partners]
          if (idx >= 0) partners[idx] = partner
          else partners.push(partner)
          return { ...prev, partners }
        }),
      upsertServiceItem: (item) =>
        update((prev) => {
          const idx = prev.serviceItems.findIndex((s) => s.id === item.id)
          const serviceItems = [...prev.serviceItems]
          if (idx >= 0) serviceItems[idx] = item
          else serviceItems.push(item)
          return { ...prev, serviceItems }
        }),
      setTermsActive: (id, active) =>
        update((prev) => ({
          ...prev,
          termsTemplates: prev.termsTemplates.map((t) =>
            t.id === id ? { ...t, active } : t,
          ),
        })),
    }),
    [store],
  )

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}

export function useAdmin() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider')
  return ctx
}

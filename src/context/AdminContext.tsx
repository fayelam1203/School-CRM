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
  type TermsTemplate,
  type QuotationTemplate,
  type QefTemplate,
  SEED_SERVICE_ITEMS,
  SEED_BATCH_PROJECT_IMPORTS,
  SEED_QEF_TEMPLATES,
} from '../data/adminMock'
import { normalizeAdminUser } from '../data/userAccess'
import { loadFromStorage, saveToStorage } from '../utils/storage'

interface AdminContextValue extends AdminStore {
  resetAdminSeed: () => void
  upsertUser: (user: AdminUser) => void
  removeUser: (userId: string) => void
  upsertEvent: (event: AdminEvent) => void
  archiveEvent: (id: string) => void
  upsertPartner: (partner: PartnerAccount) => void
  upsertServiceItem: (item: ServiceItem) => void
  rollbackBatchProjectImport: (id: string) => void
  upsertTermsTemplate: (template: TermsTemplate) => void
  upsertQuotationTemplate: (template: QuotationTemplate) => void
  upsertQefTemplate: (template: QefTemplate) => void
  setTermsActive: (id: string, active: boolean) => void
}

const AdminContext = createContext<AdminContextValue | null>(null)

function persist(store: AdminStore) {
  saveToStorage(ADMIN_STORAGE_KEY, store)
}

function isModernServiceItem(item: ServiceItem | Record<string, unknown>): item is ServiceItem {
  return 'categoryCode' in item && 'nameZh' in item
}

function normalizeTermsTemplate(template: TermsTemplate): TermsTemplate {
  return {
    ...template,
    paymentTermsZh: template.paymentTermsZh ?? '',
    paymentTermsEn: template.paymentTermsEn ?? '',
    reviewNotes: template.reviewNotes ?? '',
  }
}

function isModernQefTemplate(template: QefTemplate | Record<string, unknown>): template is QefTemplate {
  return 'code' in template && 'nameZh' in template
}

function normalizeQuotationTemplate(template: QuotationTemplate): QuotationTemplate {
  return { ...template, published: template.published ?? false }
}

function hydrateAdminStore(existing: AdminStore | null): AdminStore {
  const seeded = createSeedAdminStore()
  if (!existing?.users?.length) {
    return seeded
  }
  return {
    ...seeded,
    ...existing,
    users: existing.users.map(normalizeAdminUser),
    serviceItems:
      existing.serviceItems?.length && isModernServiceItem(existing.serviceItems[0])
        ? existing.serviceItems
        : structuredClone(SEED_SERVICE_ITEMS),
    termsTemplates: (existing.termsTemplates ?? seeded.termsTemplates).map(normalizeTermsTemplate),
    batchProjectImports: existing.batchProjectImports?.length
      ? existing.batchProjectImports
      : structuredClone(SEED_BATCH_PROJECT_IMPORTS),
    quotationTemplates: (existing.quotationTemplates ?? seeded.quotationTemplates).map(
      normalizeQuotationTemplate,
    ),
    qefTemplates:
      existing.qefTemplates?.length && isModernQefTemplate(existing.qefTemplates[0])
        ? existing.qefTemplates
        : structuredClone(SEED_QEF_TEMPLATES),
  }
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<AdminStore>(() => {
    const existing = loadFromStorage<AdminStore | null>(ADMIN_STORAGE_KEY, null)
    const hydrated = hydrateAdminStore(existing)
    persist(hydrated)
    return hydrated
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
      removeUser: (userId) =>
        update((prev) => ({
          ...prev,
          users: prev.users.filter((u) => u.id !== userId),
        })),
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
      rollbackBatchProjectImport: (id) =>
        update((prev) => ({
          ...prev,
          batchProjectImports: prev.batchProjectImports.map((batch) =>
            batch.id === id
              ? { ...batch, status: 'rolled back' as const, createdCount: 0 }
              : batch,
          ),
        })),
      upsertTermsTemplate: (template) =>
        update((prev) => {
          const normalized = normalizeTermsTemplate(template)
          const idx = prev.termsTemplates.findIndex((t) => t.id === normalized.id)
          const termsTemplates = [...prev.termsTemplates]
          if (idx >= 0) termsTemplates[idx] = normalized
          else termsTemplates.push(normalized)
          return { ...prev, termsTemplates }
        }),
      upsertQuotationTemplate: (template) =>
        update((prev) => {
          const normalized = normalizeQuotationTemplate(template)
          const idx = prev.quotationTemplates.findIndex((t) => t.id === normalized.id)
          const quotationTemplates = [...prev.quotationTemplates]
          if (idx >= 0) quotationTemplates[idx] = normalized
          else quotationTemplates.push(normalized)
          return { ...prev, quotationTemplates }
        }),
      upsertQefTemplate: (template) =>
        update((prev) => {
          const idx = prev.qefTemplates.findIndex((t) => t.id === template.id)
          const qefTemplates = [...prev.qefTemplates]
          if (idx >= 0) qefTemplates[idx] = template
          else qefTemplates.push(template)
          return { ...prev, qefTemplates }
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

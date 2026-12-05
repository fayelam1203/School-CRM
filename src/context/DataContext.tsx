import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { INITIAL_DATA } from '../data/mockData'
import type {
  AppData,
  AppSettings,
  CalendarEvent,
  CashflowAssumptions,
  Client,
  Invoice,
  Project,
  Quotation,
  QuotationSnapshot,
  QuotationStatus,
} from '../types'
import {
  DEFAULT_APP_SETTINGS,
  DEFAULT_CASHFLOW_ASSUMPTIONS,
  invoiceFinancials,
  quotationFinancials,
} from '../types'
import { clearStorageKey, loadFromStorage, saveToStorage } from '../utils/storage'

const STORAGE_KEY = 'app-data'

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function snapshotFromQuotation(q: Quotation, note?: string): QuotationSnapshot {
  return {
    revision: q.revision,
    status: q.status,
    amount: q.amount,
    depositRequired: q.depositRequired,
    depositReceived: q.depositReceived,
    balanceReceived: q.balanceReceived ?? 0,
    balance: q.balance,
    arOutstanding: q.arOutstanding,
    issueDate: q.issueDate,
    dueDate: q.dueDate,
    snapshotAt: new Date().toISOString(),
    note,
  }
}

interface DataContextValue {
  data: AppData
  clients: Client[]
  projects: Project[]
  quotations: Quotation[]
  invoices: Invoice[]
  calendarEvents: CalendarEvent[]
  cashflowAssumptions: CashflowAssumptions
  settings: AppSettings
  setData: (next: AppData) => void
  updateProjects: (projects: Project[]) => void
  upsertProject: (project: Project) => void
  createProject: (input: Omit<Project, 'id'>) => Project
  promoteDraftToPipeline: (id: string) => Project | null
  upsertClient: (client: Client) => void
  deleteClient: (id: string) => void
  createClient: (input: Omit<Client, 'id'>) => Client
  upsertQuotation: (quotation: Quotation) => void
  createQuotation: (
    input: Omit<
      Quotation,
      | 'id'
      | 'revision'
      | 'snapshots'
      | 'balance'
      | 'arOutstanding'
      | 'depositOutstanding'
      | 'balanceOutstanding'
      | 'balanceReceived'
    > & {
      revision?: number
      snapshots?: QuotationSnapshot[]
      balanceReceived?: number
      revisionOf?: string
    },
  ) => Quotation
  createQuotationRevision: (
    id: string,
    patch: Partial<
      Pick<
        Quotation,
        | 'status'
        | 'amount'
        | 'depositRequired'
        | 'depositReceived'
        | 'balanceReceived'
        | 'issueDate'
        | 'dueDate'
        | 'isOfficial'
        | 'revisionOf'
      >
    > & { note?: string },
  ) => Quotation | null
  deleteQuotation: (id: string) => void
  upsertInvoice: (invoice: Invoice) => void
  createInvoice: (
    input: Omit<Invoice, 'id' | 'balance' | 'arOutstanding'> & {
      balance?: number
      arOutstanding?: number
    },
  ) => Invoice
  deleteInvoice: (id: string) => void
  upsertCalendarEvent: (event: CalendarEvent) => void
  createCalendarEvent: (input: Omit<CalendarEvent, 'id'>) => CalendarEvent
  deleteCalendarEvent: (id: string) => void
  updateCashflowAssumptions: (patch: Partial<CashflowAssumptions>) => void
  updateSettings: (patch: Partial<AppSettings>) => void
  resetToSeed: () => void
  clearMockData: () => void
  newId: typeof nextId
}

const DataContext = createContext<DataContextValue | null>(null)

function migrateData(raw: AppData): AppData {
  return {
    ...raw,
    projects: (raw.projects ?? []).map((p) => ({
      ...p,
      tenderMilestones: p.tenderMilestones ?? '',
    })),
    quotations: (raw.quotations ?? []).map((q) => {
      const normalized = {
        ...q,
        balanceReceived: q.balanceReceived ?? 0,
        revisionOf: q.revisionOf,
        status: q.status as QuotationStatus,
      }
      const finance = quotationFinancials(normalized)
      return {
        ...normalized,
        ...finance,
        snapshots: Array.isArray(q.snapshots)
          ? q.snapshots.map((s) => ({
              ...s,
              balanceReceived: s.balanceReceived ?? 0,
            }))
          : [],
      }
    }),
    invoices: (raw.invoices ?? []).map((inv) => {
      const finance = invoiceFinancials(inv)
      const arOutstanding =
        inv.status === 'Cancelled' || inv.status === 'Settled' ? 0 : finance.arOutstanding
      return {
        ...inv,
        ...finance,
        arOutstanding,
        notes: inv.notes ?? '',
      }
    }),
    cashflowAssumptions: {
      ...DEFAULT_CASHFLOW_ASSUMPTIONS,
      ...(raw.cashflowAssumptions ?? {}),
    },
    calendarEvents: Array.isArray(raw.calendarEvents)
      ? raw.calendarEvents
      : INITIAL_DATA.calendarEvents,
    settings: {
      ...DEFAULT_APP_SETTINGS,
      ...(raw.settings ?? {}),
    },
  }
}

const EMPTY_DATA: AppData = {
  clients: [],
  projects: [],
  quotations: [],
  invoices: [],
  cashflowAssumptions: { ...DEFAULT_CASHFLOW_ASSUMPTIONS },
  calendarEvents: [],
  settings: { ...DEFAULT_APP_SETTINGS },
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setDataState] = useState<AppData>(() =>
    migrateData(loadFromStorage(STORAGE_KEY, INITIAL_DATA)),
  )

  useEffect(() => {
    saveToStorage(STORAGE_KEY, data)
  }, [data])

  const setData = useCallback((next: AppData) => {
    setDataState(migrateData(next))
  }, [])

  const updateProjects = useCallback((projects: Project[]) => {
    setDataState((prev) => ({ ...prev, projects }))
  }, [])

  const upsertProject = useCallback((project: Project) => {
    setDataState((prev) => {
      const exists = prev.projects.some((p) => p.id === project.id)
      return {
        ...prev,
        projects: exists
          ? prev.projects.map((p) => (p.id === project.id ? project : p))
          : [...prev.projects, project],
      }
    })
  }, [])

  const createProject = useCallback((input: Omit<Project, 'id'>) => {
    const project: Project = { ...input, id: nextId('prj') }
    setDataState((prev) => ({ ...prev, projects: [...prev.projects, project] }))
    return project
  }, [])

  const promoteDraftToPipeline = useCallback((id: string) => {
    let updated: Project | null = null
    setDataState((prev) => {
      const current = prev.projects.find((p) => p.id === id)
      if (!current) return prev
      updated = { ...current, isDraft: false }
      return {
        ...prev,
        projects: prev.projects.map((p) => (p.id === id ? updated! : p)),
      }
    })
    return updated
  }, [])

  const upsertClient = useCallback((client: Client) => {
    setDataState((prev) => {
      const exists = prev.clients.some((c) => c.id === client.id)
      return {
        ...prev,
        clients: exists
          ? prev.clients.map((c) => (c.id === client.id ? client : c))
          : [...prev.clients, client],
      }
    })
  }, [])

  const createClient = useCallback((input: Omit<Client, 'id'>) => {
    const client: Client = { ...input, id: nextId('cli') }
    setDataState((prev) => ({ ...prev, clients: [...prev.clients, client] }))
    return client
  }, [])

  const deleteClient = useCallback((id: string) => {
    setDataState((prev) => ({
      ...prev,
      clients: prev.clients.filter((c) => c.id !== id),
    }))
  }, [])

  const upsertQuotation = useCallback((quotation: Quotation) => {
    const finance = quotationFinancials(quotation)
    const next: Quotation = {
      ...quotation,
      ...finance,
      snapshots: quotation.snapshots ?? [],
    }
    setDataState((prev) => {
      const exists = prev.quotations.some((q) => q.id === next.id)
      return {
        ...prev,
        quotations: exists
          ? prev.quotations.map((q) => (q.id === next.id ? next : q))
          : [...prev.quotations, next],
      }
    })
  }, [])

  const createQuotation = useCallback(
    (
      input: Omit<
        Quotation,
        | 'id'
        | 'revision'
        | 'snapshots'
        | 'balance'
        | 'arOutstanding'
        | 'depositOutstanding'
        | 'balanceOutstanding'
        | 'balanceReceived'
      > & {
        revision?: number
        snapshots?: QuotationSnapshot[]
        balanceReceived?: number
        revisionOf?: string
      },
    ) => {
      const finance = quotationFinancials(input)
      const quotation: Quotation = {
        ...input,
        ...finance,
        id: nextId('quo'),
        revision: input.revision ?? 1,
        snapshots: input.snapshots ?? [],
      }
      setDataState((prev) => ({
        ...prev,
        quotations: [...prev.quotations, quotation],
      }))
      return quotation
    },
    [],
  )

  const createQuotationRevision = useCallback(
    (
      id: string,
      patch: Partial<
        Pick<
          Quotation,
          | 'status'
          | 'amount'
          | 'depositRequired'
          | 'depositReceived'
          | 'balanceReceived'
          | 'issueDate'
          | 'dueDate'
          | 'isOfficial'
          | 'revisionOf'
        >
      > & { note?: string },
    ) => {
      let updated: Quotation | null = null
      setDataState((prev) => {
        const current = prev.quotations.find((q) => q.id === id)
        if (!current) return prev
        const { note, ...fields } = patch
        const merged = { ...current, ...fields }
        const finance = quotationFinancials(merged)
        updated = {
          ...merged,
          ...finance,
          revision: current.revision + 1,
          status: (fields.status ?? current.status) as QuotationStatus,
          snapshots: [
            snapshotFromQuotation(current, note ?? `Revision ${current.revision} archived`),
            ...(current.snapshots ?? []),
          ],
        }
        return {
          ...prev,
          quotations: prev.quotations.map((q) => (q.id === id ? updated! : q)),
        }
      })
      return updated
    },
    [],
  )

  const deleteQuotation = useCallback((id: string) => {
    setDataState((prev) => ({
      ...prev,
      quotations: prev.quotations.filter((q) => q.id !== id),
    }))
  }, [])

  const normalizeInvoice = useCallback((invoice: Invoice): Invoice => {
    const finance = invoiceFinancials(invoice)
    const arOutstanding =
      invoice.status === 'Cancelled' || invoice.status === 'Settled'
        ? 0
        : finance.arOutstanding
    return {
      ...invoice,
      ...finance,
      arOutstanding,
      notes: invoice.notes ?? '',
    }
  }, [])

  const upsertInvoice = useCallback(
    (invoice: Invoice) => {
      const next = normalizeInvoice(invoice)
      setDataState((prev) => {
        const exists = prev.invoices.some((i) => i.id === next.id)
        return {
          ...prev,
          invoices: exists
            ? prev.invoices.map((i) => (i.id === next.id ? next : i))
            : [...prev.invoices, next],
        }
      })
    },
    [normalizeInvoice],
  )

  const createInvoice = useCallback(
    (
      input: Omit<Invoice, 'id' | 'balance' | 'arOutstanding'> & {
        balance?: number
        arOutstanding?: number
      },
    ) => {
      const invoice = normalizeInvoice({
        ...input,
        id: nextId('inv'),
        balance: 0,
        arOutstanding: 0,
      })
      setDataState((prev) => ({
        ...prev,
        invoices: [...prev.invoices, invoice],
      }))
      return invoice
    },
    [normalizeInvoice],
  )

  const deleteInvoice = useCallback((id: string) => {
    setDataState((prev) => ({
      ...prev,
      invoices: prev.invoices.filter((i) => i.id !== id),
    }))
  }, [])

  const upsertCalendarEvent = useCallback((event: CalendarEvent) => {
    setDataState((prev) => {
      const exists = prev.calendarEvents.some((e) => e.id === event.id)
      return {
        ...prev,
        calendarEvents: exists
          ? prev.calendarEvents.map((e) => (e.id === event.id ? event : e))
          : [...prev.calendarEvents, event],
      }
    })
  }, [])

  const createCalendarEvent = useCallback((input: Omit<CalendarEvent, 'id'>) => {
    const event: CalendarEvent = { ...input, id: nextId('evt') }
    setDataState((prev) => ({
      ...prev,
      calendarEvents: [...prev.calendarEvents, event],
    }))
    return event
  }, [])

  const deleteCalendarEvent = useCallback((id: string) => {
    setDataState((prev) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.filter((e) => e.id !== id),
    }))
  }, [])

  const updateCashflowAssumptions = useCallback((patch: Partial<CashflowAssumptions>) => {
    setDataState((prev) => ({
      ...prev,
      cashflowAssumptions: {
        ...DEFAULT_CASHFLOW_ASSUMPTIONS,
        ...prev.cashflowAssumptions,
        ...patch,
      },
    }))
  }, [])

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setDataState((prev) => ({
      ...prev,
      settings: {
        ...DEFAULT_APP_SETTINGS,
        ...prev.settings,
        ...patch,
      },
    }))
  }, [])

  const resetToSeed = useCallback(() => {
    setDataState(migrateData(INITIAL_DATA))
  }, [])

  const clearMockData = useCallback(() => {
    clearStorageKey(STORAGE_KEY)
    setDataState(migrateData(EMPTY_DATA))
  }, [])

  const value = useMemo(
    () => ({
      data,
      clients: data.clients,
      projects: data.projects,
      quotations: data.quotations,
      invoices: data.invoices,
      calendarEvents: data.calendarEvents,
      cashflowAssumptions: data.cashflowAssumptions,
      settings: data.settings,
      setData,
      updateProjects,
      upsertProject,
      createProject,
      promoteDraftToPipeline,
      upsertClient,
      deleteClient,
      createClient,
      upsertQuotation,
      createQuotation,
      createQuotationRevision,
      deleteQuotation,
      upsertInvoice,
      createInvoice,
      deleteInvoice,
      upsertCalendarEvent,
      createCalendarEvent,
      deleteCalendarEvent,
      updateCashflowAssumptions,
      updateSettings,
      resetToSeed,
      clearMockData,
      newId: nextId,
    }),
    [
      data,
      setData,
      updateProjects,
      upsertProject,
      createProject,
      promoteDraftToPipeline,
      upsertClient,
      deleteClient,
      createClient,
      upsertQuotation,
      createQuotation,
      createQuotationRevision,
      deleteQuotation,
      upsertInvoice,
      createInvoice,
      deleteInvoice,
      upsertCalendarEvent,
      createCalendarEvent,
      deleteCalendarEvent,
      updateCashflowAssumptions,
      updateSettings,
      resetToSeed,
      clearMockData,
    ],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) {
    throw new Error('useData must be used within DataProvider')
  }
  return ctx
}

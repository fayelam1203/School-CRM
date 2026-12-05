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
import type { AppData, Client, Invoice, Project, Quotation } from '../types'
import { loadFromStorage, saveToStorage } from '../utils/storage'

const STORAGE_KEY = 'app-data'

interface DataContextValue {
  data: AppData
  clients: Client[]
  projects: Project[]
  quotations: Quotation[]
  invoices: Invoice[]
  setData: (next: AppData) => void
  updateProjects: (projects: Project[]) => void
  resetToSeed: () => void
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setDataState] = useState<AppData>(() =>
    loadFromStorage(STORAGE_KEY, INITIAL_DATA),
  )

  useEffect(() => {
    saveToStorage(STORAGE_KEY, data)
  }, [data])

  const setData = useCallback((next: AppData) => {
    setDataState(next)
  }, [])

  const updateProjects = useCallback((projects: Project[]) => {
    setDataState((prev) => ({ ...prev, projects }))
  }, [])

  const resetToSeed = useCallback(() => {
    setDataState(INITIAL_DATA)
  }, [])

  const value = useMemo(
    () => ({
      data,
      clients: data.clients,
      projects: data.projects,
      quotations: data.quotations,
      invoices: data.invoices,
      setData,
      updateProjects,
      resetToSeed,
    }),
    [data, setData, updateProjects, resetToSeed],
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

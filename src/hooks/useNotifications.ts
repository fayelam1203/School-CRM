import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { SEED_NOTIFICATIONS, type CrmNotification } from '../data/notificationsMock'
import { loadFromStorage, saveToStorage } from '../utils/storage'

const STORAGE_KEY = 'notifications'

function readStore(): CrmNotification[] {
  const stored = loadFromStorage<CrmNotification[] | null>(STORAGE_KEY, null)
  if (stored?.length) return stored
  return structuredClone(SEED_NOTIFICATIONS)
}

let snapshot = readStore()
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return snapshot
}

function setStore(next: CrmNotification[]) {
  snapshot = next
  saveToStorage(STORAGE_KEY, next)
  emit()
}

export function resetNotificationsStore() {
  snapshot = structuredClone(SEED_NOTIFICATIONS)
  saveToStorage(STORAGE_KEY, snapshot)
  emit()
}

export function useNotifications() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const unreadCount = useMemo(() => items.filter((n) => !n.read).length, [items])

  const markRead = useCallback((id: string) => {
    setStore(
      getSnapshot().map((item) => (item.id === id ? { ...item, read: true } : item)),
    )
  }, [])

  const markAllRead = useCallback(() => {
    setStore(getSnapshot().map((item) => ({ ...item, read: true })))
  }, [])

  return { items, unreadCount, markRead, markAllRead }
}
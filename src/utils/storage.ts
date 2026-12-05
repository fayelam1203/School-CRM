const STORAGE_PREFIX = 'zero2-crm:'

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value))
  } catch {
    // Ignore quota / private-mode failures in scaffold
  }
}

export function clearStorageKey(key: string): void {
  localStorage.removeItem(`${STORAGE_PREFIX}${key}`)
}

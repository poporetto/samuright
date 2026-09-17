import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'

/**
 * Saved progress lives in an in-memory cache so the React tree can read it
 * synchronously. On the web the cache mirrors localStorage. In the iOS app it
 * mirrors Capacitor Preferences (UserDefaults), which the system never evicts
 * the way WKWebView storage can be; localStorage is kept as a secondary copy
 * and is migrated into Preferences the first time the app runs.
 */
const KEY_PREFIX = 'samuright-'
const native = Capacitor.isNativePlatform()
const cache = new Map<string, string>()

const localKeys = () => {
  try {
    return Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index))
      .filter((key): key is string => key?.startsWith(KEY_PREFIX) ?? false)
  } catch { return [] }
}

const readLocalStorage = (key: string) => {
  try { return localStorage.getItem(key) } catch { return null }
}

const writeLocalStorage = (key: string, value: string | null) => {
  try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value) }
  catch { /* Private browsing may block storage; the cache still holds the value. */ }
}

const writePreferences = (key: string, value: string | null) => {
  if (!native) return
  const write = value === null ? Preferences.remove({ key }) : Preferences.set({ key, value })
  write.catch(() => { /* The localStorage copy remains as a fallback. */ })
}

/** Fill the cache before the app renders. Resolves on the web immediately. */
export async function hydrateStorage() {
  localKeys().forEach((key) => { const value = readLocalStorage(key); if (value !== null) cache.set(key, value) })
  if (!native) return
  try {
    const { keys } = await Preferences.keys()
    const stored = await Promise.all(keys.filter((key) => key.startsWith(KEY_PREFIX)).map(async (key) => [key, (await Preferences.get({ key })).value] as const))
    stored.forEach(([key, value]) => { if (value !== null) cache.set(key, value) })
    // Anything only in localStorage (progress made in the web version, or
    // saved before this store existed) becomes durable now.
    cache.forEach((value, key) => { if (!keys.includes(key)) writePreferences(key, value) })
  } catch { /* Fall back to the localStorage copy already in the cache. */ }
}

export const readLocal = (key: string) => cache.get(key) ?? null

export const saveLocal = (key: string, value: unknown) => {
  const serialized = typeof value === 'string' ? value : JSON.stringify(value)
  cache.set(key, serialized)
  writeLocalStorage(key, serialized)
  writePreferences(key, serialized)
}

export const removeLocal = (key: string) => {
  cache.delete(key)
  writeLocalStorage(key, null)
  writePreferences(key, null)
}

export function readJsonStorage(storage, key, fallback = null) {
  if (!storage || !key) return fallback

  try {
    const value = storage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export function writeJsonStorage(storage, key, value) {
  if (!storage || !key) return
  storage.setItem(key, JSON.stringify(value))
}

export function removeStorageItem(storage, key) {
  if (!storage || !key) return
  storage.removeItem(key)
}

export function readTextStorage(storage, key, fallback = '') {
  if (!storage || !key) return fallback
  return storage.getItem(key) || fallback
}

export function writeTextStorage(storage, key, value) {
  if (!storage || !key) return
  storage.setItem(key, value)
}

export function getLocalStorage() {
  return typeof localStorage === 'undefined' ? null : localStorage
}

export function getSessionStorage() {
  return typeof sessionStorage === 'undefined' ? null : sessionStorage
}

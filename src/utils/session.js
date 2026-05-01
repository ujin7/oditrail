export function readSession(key) {
  const value = localStorage.getItem(key)
  if (!value) return null

  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

export function writeSession(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function removeSession(key) {
  localStorage.removeItem(key)
}

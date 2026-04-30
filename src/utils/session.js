export function readSession(key) {
  const value = sessionStorage.getItem(key)
  return value ? JSON.parse(value) : null
}

export function writeSession(key, value) {
  sessionStorage.setItem(key, JSON.stringify(value))
}

export function removeSession(key) {
  sessionStorage.removeItem(key)
}

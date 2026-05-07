import { logger } from './logger'

export function getErrorMessage(error, fallback = '요청을 처리하지 못했습니다.') {
  if (error?.message) return error.message
  if (typeof error === 'string' && error.trim()) return error
  return fallback
}

export function isRateLimitError(error) {
  return error?.status === 429 || String(error?.message || '').includes('429')
}

export function logHandledError(label, error) {
  logger.warn(label, error)
}

export async function withFallback(action, fallback, label = 'fallback') {
  try {
    return await action()
  } catch (error) {
    logHandledError(label, error)
    return typeof fallback === 'function' ? fallback(error) : fallback
  }
}

export async function withHandledError(action, handler, label = 'handled error') {
  try {
    return await action()
  } catch (error) {
    logHandledError(label, error)
    handler?.(error)
    throw error
  }
}

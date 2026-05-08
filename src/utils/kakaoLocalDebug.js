import { logger } from './logger'

const DEBUG_KAKAO_LOCAL = import.meta.env.VITE_DEBUG_KAKAO_LOCAL === 'true'

export function debugKakaoLocal(message, payload = {}) {
  if (!DEBUG_KAKAO_LOCAL) return
  logger.debug(`[Kakao Local] ${message}`, sanitizePayload(payload))
}

function sanitizePayload(payload) {
  return Object.fromEntries(
    Object.entries(payload).filter(([key]) => !/key|token|authorization|secret/i.test(key))
  )
}

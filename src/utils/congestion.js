export function parseCongestionRate(rate) {
  if (rate === null || rate === undefined) return null
  if (typeof rate === 'string' && rate.trim() === '') return null

  const parsed = Number(rate)
  return Number.isFinite(parsed) ? parsed : null
}

export function hasCongestionRate(rate) {
  return parseCongestionRate(rate) !== null
}

export function formatCongestionRate(rate) {
  const parsed = parseCongestionRate(rate)
  if (parsed === null) return '혼잡도 정보 없음'
  return `${parsed.toFixed(1)}%`
}

export function getCongestionColor(rate) {
  const parsed = parseCongestionRate(rate)
  if (parsed === null) return 'bg-gray-100 text-gray-400'
  if (parsed < 30) return 'bg-emerald-100 text-emerald-700'
  if (parsed < 60) return 'bg-yellow-100 text-yellow-700'
  return 'bg-red-100 text-red-700'
}

export function getCongestionLabel(rate) {
  const parsed = parseCongestionRate(rate)
  if (parsed === null) return '혼잡도 정보 없음'
  if (parsed < 30) return '여유'
  if (parsed < 60) return '보통'
  return '혼잡'
}

export function formatDateYmd(value) {
  if (!value) return '-'
  return value.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3')
}

export function todayYmd() {
  return new Date().toISOString().slice(0, 10).replace(/-/g, '')
}

export function toInputDate(date = new Date()) {
  return date.toISOString().slice(0, 10)
}

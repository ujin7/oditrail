export function getCongestionColor(rate) {
  if (rate === null || rate === undefined) return 'bg-gray-100 text-gray-400'
  if (rate < 30) return 'bg-emerald-100 text-emerald-700'
  if (rate < 60) return 'bg-yellow-100 text-yellow-700'
  return 'bg-red-100 text-red-700'
}

export function getCongestionLabel(rate) {
  if (rate === null || rate === undefined) return '확인 중'
  if (rate < 30) return '여유'
  if (rate < 60) return '보통'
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

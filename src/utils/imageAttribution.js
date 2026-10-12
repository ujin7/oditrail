import { normalizeImageUrl } from './audioUrl'

export function normalizeImageAttribution(image = {}) {
  const url = normalizeImageUrl(image.image_url || image.url || '')
  if (!url) return null

  return {
    url,
    image_url: url,
    source: normalizeCreditText(image.source),
    source_url: normalizeCreditText(image.source_url || image.sourceUrl),
    sort_order: image.sort_order ?? image.sortOrder ?? 0,
  }
}

export function makeImageAttributionItems(images = []) {
  const seen = new Set()

  return images
    .map((image, index) => {
      const normalized = normalizeImageAttribution(image)
      return normalized ? { ...normalized, originalIndex: index } : null
    })
    .filter(Boolean)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.originalIndex - b.originalIndex)
    .filter(item => {
      if (seen.has(item.url)) return false
      seen.add(item.url)
      return true
    })
}

export function makeUncreditedImageItem(url) {
  const normalizedUrl = normalizeImageUrl(url || '')
  return normalizedUrl ? { url: normalizedUrl, image_url: normalizedUrl, source: '', source_url: '', sort_order: 0 } : null
}

export function getImageCreditForUrl(url, ...sources) {
  const normalizedUrl = normalizeImageUrl(url || '')
  if (!normalizedUrl) return null

  const candidates = sources
    .flatMap(source => getAttributionCandidates(source))
    .map(normalizeImageAttribution)
    .filter(Boolean)

  return candidates.find(candidate => candidate.url === normalizedUrl && candidate.source) || null
}

export function getImageCreditLabel(image) {
  const source = normalizeCreditText(image?.source)
  return source ? `사진 출처: ${source}` : ''
}

function getAttributionCandidates(source) {
  if (!source) return []
  if (Array.isArray(source)) return source

  return [
    ...(source.detail_images || []),
    ...(source.tourist_spot_images || []),
    ...(source.experienceContent?.detail_images || []),
    ...(source.experienceContent?.tourist_spot_images || []),
  ]
}

function normalizeCreditText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

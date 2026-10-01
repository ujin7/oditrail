import { getSupabaseStoragePublicUrl } from '../lib/supabase'

export const AUDIO_URL_KEYS = [
  'audioUrl',
  'audioURL',
  'audio_url',
  'audio',
  'audioFile',
  'audiofile',
  'audioFileUrl',
  'audioFileURL',
  'audioFilePath',
  'audioGuideUrl',
  'guideAudioUrl',
  'playUrl',
  'playURL',
  'mp3Url',
  'mp3URL',
  'fileUrl',
  'fileURL',
  'url',
  'voiceUrl',
  'downloadUrl',
  'soundUrl',
  'soundURL',
  'listenUrl',
  'stAudioUrl',
  'stAudioFile',
]

export const IMAGE_URL_KEYS = [
  'imageUrl',
  'imageURL',
  'image_url',
  'heroUrl',
  'hero_url',
  'imgUrl',
  'imgURL',
  'thumbnailUrl',
  'thumbnail_url',
  'thumbUrl',
  'firstImage',
  'firstimage',
]

export function getAudioUrl(value) {
  return getMediaUrl(value, AUDIO_URL_KEYS, isLikelyAudioUrlKey, isLikelyPlayableUrl, normalizeAudioUrl)
}

export function getImageUrl(value) {
  return getMediaUrl(value, IMAGE_URL_KEYS, isLikelyImageUrlKey, isLikelyImageUrl, normalizeImageUrl)
}

export function getPlayableAudioItems(items = []) {
  const map = new Map()

  items.forEach(item => {
    const url = getAudioUrl(item)
    if (url && !map.has(url)) map.set(url, item)
  })

  return [...map.values()]
}

export function normalizeAudioUrl(value = '') {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('//')) return `https:${trimmed}`
  return trimmed.replace(/^http:\/\//, 'https://')
}

export function normalizeImageUrl(value = '') {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('//')) return `https:${trimmed}`
  if (/^http:\/\//i.test(trimmed)) return trimmed.replace(/^http:\/\//, 'https://')
  return getSupabaseStoragePublicUrl(trimmed)
}

function getMediaUrl(value, keys, keyPredicate, valuePredicate, normalize) {
  if (!value) return ''
  if (typeof value === 'string') return valuePredicate(value) ? normalize(value) : ''

  const directValue = keys.map(key => value?.[key]).find(candidate =>
    isNonEmptyString(candidate) && valuePredicate(candidate)
  )

  if (isNonEmptyString(directValue)) return normalize(directValue)

  const deepValue = findUrlDeep(value, keyPredicate, valuePredicate)
  return deepValue ? normalize(deepValue) : ''
}

function findUrlDeep(value, keyPredicate, valuePredicate) {
  if (!value || typeof value !== 'object') return ''

  for (const [key, nestedValue] of Object.entries(value)) {
    if (isNonEmptyString(nestedValue) && keyPredicate(key) && valuePredicate(nestedValue)) {
      return nestedValue
    }
  }

  for (const nestedValue of Object.values(value)) {
    if (nestedValue && typeof nestedValue === 'object') {
      const nestedUrl = findUrlDeep(nestedValue, keyPredicate, valuePredicate)
      if (nestedUrl) return nestedUrl
    }
  }

  return ''
}

function isLikelyAudioUrlKey(key) {
  const normalizedKey = key.toLowerCase()
  return ['audio', 'url', 'mp3', 'file', 'voice', 'download', 'play', 'sound'].some(part =>
    normalizedKey.includes(part)
  )
}

function isLikelyImageUrlKey(key) {
  const normalizedKey = key.toLowerCase()
  return ['image', 'img', 'thumb', 'photo', 'picture'].some(part =>
    normalizedKey.includes(part)
  )
}

function isLikelyPlayableUrl(value) {
  return /\.(mp3|m4a|wav|ogg)(\?|$)/i.test(value)
}

function isLikelyImageUrl(value) {
  return /^https?:\/\//i.test(value) || /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(value) || !/\s/.test(value)
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim()
}

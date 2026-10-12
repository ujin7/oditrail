import { logger } from './logger'
import { getDisplayCourseItemName } from './spotName'

const FALLBACK_COORDINATES = [
  { keywords: ['불국사'], lat: 35.7902, lng: 129.3317 },
  { keywords: ['석굴암'], lat: 35.7948, lng: 129.3463 },
  { keywords: ['첨성대'], lat: 35.8347, lng: 129.2194 },
  { keywords: ['동궁과 월지', '월지', '안압지'], lat: 35.8347, lng: 129.2252 },
  { keywords: ['대릉원', '천마총'], lat: 35.835, lng: 129.2145 },
  { keywords: ['경주 나정', '나정'], lat: 35.8167, lng: 129.2028 },
  { keywords: ['경주 계림', '계림'], lat: 35.8345, lng: 129.2214 },
  { keywords: ['월정교'], lat: 35.8291, lng: 129.2187 },
  { keywords: ['교촌마을', '교촌한옥마을'], lat: 35.8299, lng: 129.2169 },
  { keywords: ['경주 월성', '월성'], lat: 35.8319, lng: 129.225 },
  { keywords: ['황룡사지'], lat: 35.8374, lng: 129.2321 },
  { keywords: ['분황사'], lat: 35.8407, lng: 129.2336 },
  { keywords: ['김유신묘'], lat: 35.8499, lng: 129.1884 },
  { keywords: ['오릉'], lat: 35.8186, lng: 129.2116 },
  { keywords: ['포석정지', '포석정'], lat: 35.8095, lng: 129.2166 },
  { keywords: ['감은사지'], lat: 35.7455, lng: 129.4752 },
  { keywords: ['경주 도리마을', '도리마을'], lat: 35.9896, lng: 129.2025 },
  { keywords: ['경주 삼릉숲', '삼릉숲'], lat: 35.7984, lng: 129.2123 },
  { keywords: ['주상절리', '양남'], lat: 35.6779, lng: 129.4758 },
  { keywords: ['도산서원'], lat: 36.7274, lng: 128.8437 },
  { keywords: ['금오산올레길', '금오산'], lat: 36.1073, lng: 128.3187 },
]

export function pickCoordinateFields(spot = {}) {
  if (!spot) return {}

  return {
    mapX: spot.mapX,
    mapY: spot.mapY,
    lat: spot.lat,
    lng: spot.lng,
    latitude: spot.latitude,
    longitude: spot.longitude,
    wgs84Lat: spot.wgs84Lat,
    wgs84Lon: spot.wgs84Lon,
  }
}

export function getMappableCourseSpots(course = []) {
  return course
    .filter(item => item && !item.isScheduleSlot)
    .map((item, index) => {
      const coordinates = getCourseItemCoordinates(item)
      if (!coordinates) {
        logger.debug('Missing coordinates:', item)
        return null
      }

      const rawName = item.rlteTatsNm || item.title || item.name || `장소 ${index + 1}`

      return {
        ...coordinates,
        item,
        index,
        originalOrder: item.order || index + 1,
        name: getDisplayCourseItemName(item) || rawName,
        searchName: rawName,
      }
    })
    .filter(Boolean)
    .map(spot => ({
      ...spot,
      order: Number(spot.originalOrder) || spot.index + 1,
    }))
}

export function getCourseItemCoordinates(item = {}) {
  if (!item) return null

  const lat = toNumber(
    item.lat ??
      item.latitude ??
      item.mapY ??
      item.y ??
      item.wgs84Lat ??
      item.experienceContent?.lat
  )
  const lng = toNumber(
    item.lng ??
      item.lon ??
      item.longitude ??
      item.mapX ??
      item.x ??
      item.wgs84Lon ??
      item.experienceContent?.lng
  )

  if (isValidCoordinate(lat, lng)) return { lat, lng }

  const fallback = findFallbackCoordinates(item)
  return fallback ? { lat: fallback.lat, lng: fallback.lng } : null
}

function findFallbackCoordinates(item) {
  const text = [
    item.rlteTatsNm,
    item.title,
    item.name,
    item.api_title,
    item.experienceContent?.title,
    item.experienceContent?.api_title,
  ].filter(Boolean).join(' ')

  return FALLBACK_COORDINATES.find(entry =>
    entry.keywords.some(keyword => text.includes(keyword))
  )
}

function isValidCoordinate(lat, lng) {
  return Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= 30 &&
    lat <= 40 &&
    lng >= 120 &&
    lng <= 135
}

function toNumber(value) {
  if (value === null || value === undefined || value === '') return NaN
  return Number(value)
}

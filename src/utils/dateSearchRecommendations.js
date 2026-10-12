import { getSpotList } from '../api/tourApi'
import { FEATURED_REGIONS } from '../data/regions'
import { parseCongestionRate } from './congestion'
import { enrichDateSpotDisplay } from './dateSpotDisplay'
import { getDateSearchTouristSpotsFromDB } from './experience'

export async function getDateSearchRecommendations({ dateYmd, onProgress } = {}) {
  if (!dateYmd) return { ranking: [], totalSpots: 0, matchedCount: 0 }

  const results = []
  let totalSpots = 0
  let matchedCount = 0

  await Promise.all(
    FEATURED_REGIONS.map(async region => {
      const dbSpots = await getDateSearchTouristSpotsFromDB(region.name)
      totalSpots += dbSpots.length

      const apiItems = await getSpotList({
        areaCd: region.areaCd,
        signguCd: region.signguCd,
      })
      const datedApiItems = apiItems.filter(item => item.baseYmd === dateYmd)

      dbSpots.forEach(dbSpot => {
        const apiMatch = findCongestionMatch(dbSpot, datedApiItems)
        const rate = parseCongestionRate(apiMatch?.cnctrRate)
        if (!apiMatch || rate === null) return

        matchedCount += 1
        results.push(makeDateRecommendation({ dbSpot, apiMatch, region, rate }))
      })

      onProgress?.()
    })
  )

  const ranking = dedupeBySpotId(results)
    .sort((a, b) => a.congestionRate - b.congestionRate)
    .slice(0, 10)

  return { ranking, totalSpots, matchedCount }
}

function makeDateRecommendation({ dbSpot, apiMatch, region, rate }) {
  const title = dbSpot.title || dbSpot.spot_name || dbSpot.api_title

  return enrichDateSpotDisplay({
    ...apiMatch,
    id: dbSpot.id || dbSpot.spot_id || title,
    spot_id: dbSpot.spot_id,
    tAtsCd: apiMatch.tAtsCd || dbSpot.spot_id || title,
    tAtsNm: title,
    name: title,
    api_title: dbSpot.api_title || title,
    regionName: dbSpot.region || region.name,
    area: dbSpot.region || region.name,
    areaCd: region.areaCd,
    signguCd: region.signguCd,
    cnctrRate: apiMatch.cnctrRate,
    congestionRate: rate,
    hasAudio: Boolean(dbSpot.has_official_audio || dbSpot.audio_url || dbSpot.script || dbSpot.story || dbSpot.tts_script),
    audioSpot: dbSpot.odii_tid && dbSpot.odii_tlid
      ? { tid: dbSpot.odii_tid, tlid: dbSpot.odii_tlid, title: dbSpot.api_title || title, area: dbSpot.region || region.name }
      : null,
    imageUrl: dbSpot.image_url || dbSpot.thumbnail_url || '',
    thumbnailUrl: dbSpot.thumbnail_url || '',
    heroUrl: dbSpot.hero_url || '',
    detailImageUrls: dbSpot.detail_image_urls || [],
    tourist_spot_images: dbSpot.tourist_spot_images || [],
    experienceContent: dbSpot,
    lat: dbSpot.lat,
    lng: dbSpot.lng,
    mapY: dbSpot.lat,
    mapX: dbSpot.lng,
    matchSourceName: apiMatch.tAtsNm,
  })
}

function findCongestionMatch(dbSpot, apiItems) {
  const dbNames = getDbNames(dbSpot).map(normalizeName).filter(Boolean)
  if (dbNames.length === 0) return null

  const exactMatch = apiItems.find(item =>
    getApiNames(item).map(normalizeName).some(apiName => dbNames.includes(apiName))
  )
  if (exactMatch) return exactMatch

  return apiItems.find(item => {
    const apiNames = getApiNames(item).map(normalizeName).filter(Boolean)
    return apiNames.some(apiName =>
      dbNames.some(dbName => isSafeNameMatch(dbName, apiName) && isCoordinateCompatible(dbSpot, item))
    )
  }) || null
}

function getDbNames(spot = {}) {
  return [
    spot.spot_name,
    spot.title,
    spot.api_title,
  ].filter(Boolean)
}

function getApiNames(item = {}) {
  return [
    item.tAtsNm,
    item.touristName,
    item.spotName,
    item.name,
    item.title,
  ].filter(Boolean)
}

function normalizeName(value = '') {
  return String(value)
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/경주시|경주/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .trim()
    .toLowerCase()
}

function isSafeNameMatch(a, b) {
  if (!a || !b) return false
  if (a.length < 4 || b.length < 4) return false
  if (Math.abs(a.length - b.length) <= 3 && (a.includes(b) || b.includes(a))) return true

  return getNameSimilarity(a, b) >= 0.86
}

function getNameSimilarity(a, b) {
  const longer = a.length >= b.length ? a : b
  const shorter = a.length >= b.length ? b : a
  if (!longer) return 1

  return (longer.length - getEditDistance(longer, shorter)) / longer.length
}

function getEditDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0))

  for (let i = 0; i <= a.length; i += 1) dp[i][0] = i
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      )
    }
  }

  return dp[a.length][b.length]
}

function isCoordinateCompatible(dbSpot, apiItem) {
  const dbCoordinates = getCoordinates(dbSpot)
  const apiCoordinates = getCoordinates(apiItem)
  if (!dbCoordinates || !apiCoordinates) return true

  return getDistanceKm(dbCoordinates, apiCoordinates) <= 2
}

function getCoordinates(item = {}) {
  const lat = Number(item.lat ?? item.latitude ?? item.mapY ?? item.y ?? item.wgs84Lat)
  const lng = Number(item.lng ?? item.lon ?? item.longitude ?? item.mapX ?? item.x ?? item.wgs84Lon)

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (lat === 0 || lng === 0) return null
  return { lat, lng }
}

function getDistanceKm(a, b) {
  const earthRadiusKm = 6371
  const dLat = toRadians(b.lat - a.lat)
  const dLng = toRadians(b.lng - a.lng)
  const lat1 = toRadians(a.lat)
  const lat2 = toRadians(b.lat)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

function toRadians(value) {
  return value * (Math.PI / 180)
}

function dedupeBySpotId(items) {
  const map = new Map()

  items.forEach(item => {
    const key = item.spot_id || normalizeName(item.tAtsNm)
    const current = map.get(key)
    if (!current || item.congestionRate < current.congestionRate) {
      map.set(key, item)
    }
  })

  return [...map.values()]
}

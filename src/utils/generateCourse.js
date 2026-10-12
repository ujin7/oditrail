import { findAudioSpot, findPlayableAudioSpot } from '../api/audioSpots'

const CATEGORY_KEYWORDS = {
  historyCulture: ['역사', '문화', '사찰', '왕릉', '유적', '박물관', '한옥', '신라'],
  natureWalk: ['자연', '숲', '산', '바다', '호수', '공원', '전망대', '길'],
  food: ['막걸리', '도다리', '음식', '미식', '맛집', '식당'],
  nightMood: ['월지', '월정교', '야경', '보문정', '황리단길', '연못', '반영'],
  activity: ['체험', '파크', '포토존', '놀이'],
}

const MAX_BRUTE_FORCE_SPOTS = 8
const MAX_ROUTE_INCREASE_SCORE = 24

export function generateCourse(selectedSpot, relatedItems = [], spotItems = [], options = {}) {
  const userSelectedSpots = getUserSelectedTourItems(selectedSpot)
  if (!userSelectedSpots.length) return []

  const selectedNames = new Set(userSelectedSpots.map(item => getComparableName(item.rlteTatsNm)).filter(Boolean))
  const candidates = uniqueByName([...spotItems, ...relatedItems])
    .filter(item => item.rlteTatsNm && !selectedNames.has(getComparableName(item.rlteTatsNm)))
    .filter(isTourCandidate)

  const supplementedTourSpots = appendSupplementalTourSpots(userSelectedSpots, candidates)
  const optimizedTourSpots = optimizeVisitOrder(supplementedTourSpots)
  const course = insertScheduleSlots(optimizedTourSpots, selectedSpot, options)

  return attachTimeLabels(course)
}

function getUserSelectedTourItems(selectedSpot) {
  const rawSelected = selectedSpot?.selectedSpots?.length
    ? selectedSpot.selectedSpots
    : [selectedSpot]

  return uniqueByName(rawSelected)
    .map(item => ({
      ...item,
      rlteCtgryLclsNm: item.rlteCtgryLclsNm || '관광지',
      isUserSelected: true,
    }))
    .filter(item => item.rlteTatsNm)
}

function appendSupplementalTourSpots(selectedItems, candidates) {
  const targetCount = getTargetTourSpotCount(selectedItems.length)
  const nextItems = [...selectedItems]

  while (nextItems.length < targetCount) {
    const selectedNames = new Set(nextItems.map(item => getComparableName(item.rlteTatsNm)).filter(Boolean))
    const next = candidates
      .filter(item => !selectedNames.has(getComparableName(item.rlteTatsNm)))
      .map(item => ({ item, score: scoreSupplementalSpot(item, nextItems) }))
      .sort((a, b) => b.score - a.score || compareStableCourseItem(a.item, b.item))
      .map(({ item }) => item)[0]

    if (!next) break
    nextItems.push({
      ...next,
      isAutoSupplemented: true,
    })
  }

  return nextItems
}

function getTargetTourSpotCount(selectedCount) {
  if (selectedCount <= 1) return 4
  if (selectedCount === 2) return 4
  return selectedCount
}

function scoreSupplementalSpot(item, selectedItems) {
  const categories = classifySpot(item)
  let score = getSupplementDistanceScore(item, selectedItems)

  score += getRouteIncreaseScore(item, selectedItems)

  if (findPlayableAudioSpot(item.rlteTatsNm)) score += 12
  if (item.experienceContent) score += 10
  if (categories.includes('historyCulture') || categories.includes('natureWalk')) score += 4
  if (addsCategoryVariety(item, selectedItems)) score += 6
  if (isSameArea(item, selectedItems[0])) score += 5

  return score
}

function getRouteIncreaseScore(item, selectedItems) {
  const increaseKm = getRouteIncreaseKm(item, selectedItems)
  if (increaseKm === null) return 0

  if (increaseKm <= 1) return MAX_ROUTE_INCREASE_SCORE
  if (increaseKm <= 3) return 18
  if (increaseKm <= 7) return 10
  if (increaseKm <= 15) return 2
  if (increaseKm <= 25) return -10
  return -24
}

function getRouteIncreaseKm(item, selectedItems) {
  if (!getCoordinates(item)) return null

  const currentDistance = getOptimizedTourDistance(selectedItems)
  const nextDistance = getOptimizedTourDistance([...selectedItems, item])
  if (currentDistance === null || nextDistance === null) return null

  return Math.max(0, nextDistance - currentDistance)
}

function getSupplementDistanceScore(item, selectedItems) {
  if (!getCoordinates(item)) return 0
  const distances = selectedItems
    .map(selected => calculateDistanceKm(selected, item))
    .filter(distance => distance !== null)

  if (!distances.length) return 0

  const nearestDistance = Math.min(...distances)
  if (nearestDistance <= 1) return 45
  if (nearestDistance <= 3) return 38
  if (nearestDistance <= 7) return 28
  if (nearestDistance <= 15) return 16
  if (nearestDistance <= 30) return 6
  return -8
}

function addsCategoryVariety(item, selectedItems) {
  const itemCategories = classifySpot(item).filter(category => category !== 'tour' && category !== 'other')
  if (!itemCategories.length) return false

  const selectedCategories = new Set(selectedItems.flatMap(selected => classifySpot(selected)))
  return itemCategories.some(category => !selectedCategories.has(category))
}

function optimizeVisitOrder(items = []) {
  const indexedItems = items.map((item, index) => ({ item, index }))
  const mappableItems = indexedItems.filter(({ item }) => getCoordinates(item))
  const unmappableItems = indexedItems.filter(({ item }) => !getCoordinates(item))

  if (mappableItems.length <= 1) return items

  const orderedMappable = mappableItems.length <= MAX_BRUTE_FORCE_SPOTS
    ? findShortestOpenRoute(mappableItems)
    : improveRouteWithTwoOpt(buildNearestNeighborRoute(mappableItems))

  return [...orderedMappable, ...unmappableItems].map(({ item }) => item)
}

function findShortestOpenRoute(items) {
  let bestRoute = items
  let bestDistance = Infinity

  permute(items, route => {
    const distance = getRouteDistance(route)
    if (distance < bestDistance || (distance === bestDistance && compareRoute(route, bestRoute) < 0)) {
      bestDistance = distance
      bestRoute = [...route]
    }
  })

  return bestRoute
}

function permute(items, visit, start = 0) {
  if (start >= items.length - 1) {
    visit(items)
    return
  }

  for (let index = start; index < items.length; index += 1) {
    swap(items, start, index)
    permute(items, visit, start + 1)
    swap(items, start, index)
  }
}

function buildNearestNeighborRoute(items) {
  const remaining = [...items].sort((a, b) => compareStableCourseItem(a.item, b.item))
  const route = [remaining.shift()]

  while (remaining.length) {
    const current = route[route.length - 1]
    const nextIndex = remaining
      .map((candidate, index) => ({
        index,
        distance: calculateDistanceKm(current.item, candidate.item) ?? Infinity,
        item: candidate.item,
      }))
      .sort((a, b) => a.distance - b.distance || compareStableCourseItem(a.item, b.item))[0].index

    route.push(remaining.splice(nextIndex, 1)[0])
  }

  return route
}

function improveRouteWithTwoOpt(route) {
  let best = [...route]
  let improved = true

  while (improved) {
    improved = false

    for (let start = 1; start < best.length - 2; start += 1) {
      for (let end = start + 1; end < best.length - 1; end += 1) {
        const candidate = [
          ...best.slice(0, start),
          ...best.slice(start, end + 1).reverse(),
          ...best.slice(end + 1),
        ]

        if (getRouteDistance(candidate) < getRouteDistance(best)) {
          best = candidate
          improved = true
        }
      }
    }
  }

  return best
}

function insertScheduleSlots(tourSpots, selectedSpot, options = {}) {
  const course = []
  const lunchIndex = getLunchInsertIndex(tourSpots.length)
  const restIndex = getRestInsertIndex(tourSpots.length)
  let hasLunchSlot = false
  let hasRestSlot = false

  tourSpots.forEach((spot, index) => {
    if (index === lunchIndex) {
      course.push(makeScheduleItem('meal', '점심 식사', '식사', selectedSpot?.area))
      hasLunchSlot = true
    }
    if (index === restIndex) {
      course.push(makeScheduleItem('rest', '휴식 / 카페', '휴식', selectedSpot?.area))
      hasRestSlot = true
    }
    course.push(spot)
  })

  if (!hasLunchSlot) {
    course.push(makeScheduleItem('meal', '점심 식사', '식사', selectedSpot?.area))
  }

  if (!hasRestSlot) {
    course.push(makeScheduleItem('rest', '휴식 / 카페', '휴식', selectedSpot?.area))
  }

  if (options.includeDinner !== false) {
    course.push(makeScheduleItem('dinner', '저녁 식사', '식사', selectedSpot?.area))
  }

  if (course.length < 4 && options.allowScheduleFill !== false) {
    course.push(makeScheduleItem('walk', '주변 산책', '관광지', selectedSpot?.area))
  }

  return course
}

function getLunchInsertIndex(tourSpotCount) {
  if (tourSpotCount <= 2) return Math.min(1, tourSpotCount)
  if (tourSpotCount === 3) return 1
  if (tourSpotCount === 4) return 2
  return Math.ceil(tourSpotCount / 2)
}

function getRestInsertIndex(tourSpotCount) {
  return getLunchInsertIndex(tourSpotCount)
}

function classifySpot(item) {
  const text = getSearchText(item)
  const categories = Object.entries(CATEGORY_KEYWORDS)
    .filter(([, keywords]) => keywords.some(keyword => text.includes(keyword)))
    .map(([category]) => category)

  if (categories.length) return categories
  if (isTourLike(item)) return ['tour']
  return ['other']
}

function calculateDistanceKm(a, b) {
  const from = getCoordinates(a)
  const to = getCoordinates(b)
  if (!from || !to) return null

  const earthRadiusKm = 6371
  const dLat = toRadians(to.lat - from.lat)
  const dLng = toRadians(to.lng - from.lng)
  const lat1 = toRadians(from.lat)
  const lat2 = toRadians(to.lat)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

function attachTimeLabels(course) {
  let mealCount = 0
  let hasPassedLunch = false

  return course
    .filter(Boolean)
    .map((item, idx) => {
      const publicItem = { ...item }
      delete publicItem.excludedNames

      if (isMealCategory(publicItem)) {
        mealCount += 1
        publicItem.timeLabel = mealCount === 1 ? '점심' : '저녁'
        if (mealCount === 1) hasPassedLunch = true
        if (publicItem.isScheduleSlot) publicItem.rlteTatsNm = `${publicItem.timeLabel} 식사`
      } else if (isRestCategory(publicItem)) {
        publicItem.timeLabel = '휴식'
        if (publicItem.isScheduleSlot) publicItem.rlteTatsNm = '휴식 / 카페'
      } else {
        publicItem.timeLabel = hasPassedLunch ? '오후' : '오전'
      }

      return {
        ...publicItem,
        order: idx + 1,
      }
    })
}

function uniqueByName(items = []) {
  const map = new Map()

  items.forEach(item => {
    const normalized = normalizeItem(item)
    const name = normalized.rlteTatsNm
    if (!name) return

    const key = getComparableName(name)
    const current = map.get(key)
    if (!current) {
      map.set(key, normalized)
      return
    }

    map.set(key, mergeCourseItem(current, normalized))
  })

  return [...map.values()]
}

function normalizeItem(item = {}) {
  if (!item) return {}
  if (item.rlteTatsNm) {
    return {
      ...item,
      rlteTatsCd: item.rlteTatsCd || item.tAtsCd || item.contentid || item.id || item.rlteTatsNm,
      audioSpot: item.audioSpot || findAudioSpot(item.rlteTatsNm),
      ...getCoordinateFields(item),
    }
  }

  const name = item.tAtsNm || item.title || item.name || ''
  return {
    ...item,
    rlteTatsCd: item.tAtsCd || item.contentid || item.id || name,
    rlteTatsNm: name,
    rlteCtgryLclsNm: item.rlteCtgryLclsNm || item.category || '관광지',
    rlteCtgryMclsNm: item.rlteCtgryMclsNm || item.areaNm || item.signguNm || item.area || '지역 관광지',
    audioSpot: item.audioSpot || findAudioSpot(name),
    ...getCoordinateFields(item),
  }
}

function makeScheduleItem(id, name, category, area) {
  return {
    rlteTatsCd: `schedule-${id}`,
    rlteTatsNm: name,
    rlteCtgryLclsNm: category,
    rlteCtgryMclsNm: area,
    isScheduleSlot: true,
  }
}

function mergeCourseItem(current, next) {
  return {
    ...current,
    ...getCoordinateFields(current, next),
    imageUrl: current.imageUrl || next.imageUrl,
    thumbnailUrl: current.thumbnailUrl || next.thumbnailUrl,
    heroUrl: current.heroUrl || next.heroUrl,
    detailImageUrls: current.detailImageUrls?.length ? current.detailImageUrls : next.detailImageUrls,
    experienceContent: current.experienceContent || next.experienceContent,
    audioSpot: current.audioSpot || next.audioSpot,
    hasAudio: current.hasAudio || next.hasAudio,
  }
}

function getCoordinateFields(primary = {}, fallback = {}) {
  const safePrimary = primary || {}
  const safeFallback = fallback || {}

  return {
    mapX: safePrimary.mapX ?? safePrimary.lng ?? safePrimary.longitude ?? safePrimary.x ?? safeFallback.mapX,
    mapY: safePrimary.mapY ?? safePrimary.lat ?? safePrimary.latitude ?? safePrimary.y ?? safeFallback.mapY,
    lat: safePrimary.lat ?? safePrimary.latitude ?? safePrimary.mapY ?? safePrimary.y ?? safeFallback.lat,
    lng: safePrimary.lng ?? safePrimary.lon ?? safePrimary.longitude ?? safePrimary.mapX ?? safePrimary.x ?? safeFallback.lng,
    latitude: safePrimary.latitude ?? safeFallback.latitude,
    longitude: safePrimary.longitude ?? safeFallback.longitude,
    wgs84Lat: safePrimary.wgs84Lat ?? safeFallback.wgs84Lat,
    wgs84Lon: safePrimary.wgs84Lon ?? safeFallback.wgs84Lon,
  }
}

function isTourCandidate(item) {
  if (!item?.rlteTatsNm) return false
  if (isMealCategory(item) || isRestCategory(item)) return false

  const categories = classifySpot(item)
  return !categories.includes('food') && !isCafeOrRest(item)
}

function isMealCategory(item) {
  return item?.rlteCtgryLclsNm === '식사' || item?.rlteCtgryLclsNm === '음식'
}

function isRestCategory(item) {
  return item?.rlteCtgryLclsNm === '휴식'
}

function isSameArea(item, baseSpot) {
  const itemArea = item.rlteCtgryMclsNm || item.areaNm || item.signguNm || item.area
  const baseArea = baseSpot?.rlteCtgryMclsNm || baseSpot?.areaNm || baseSpot?.signguNm || baseSpot?.area
  if (!itemArea || !baseArea) return false
  return String(itemArea).includes(baseArea) || String(baseArea).includes(itemArea)
}

function isCafeOrRest(item) {
  const text = getSearchText(item)
  return ['카페', '커피', '찻집', '휴식', '휴게'].some(keyword => text.includes(keyword))
}

function isTourLike(item) {
  const text = getSearchText(item)
  return ['관광', '명소', '문화', '여행', '코스'].some(keyword => text.includes(keyword))
}

function getSearchText(item = {}) {
  return [
    item.rlteTatsNm,
    item.rlteCtgryLclsNm,
    item.rlteCtgryMclsNm,
    item.tAtsNm,
    item.areaNm,
    item.signguNm,
    item.title,
    item.name,
    item.category,
    item.experienceContent?.title,
    item.experienceContent?.category,
    item.experienceContent?.region,
  ].filter(Boolean).join(' ')
}

function getCoordinates(item = {}) {
  const lat = toNumber(item.lat ?? item.latitude ?? item.mapY ?? item.y ?? item.wgs84Lat ?? item.experienceContent?.lat)
  const lng = toNumber(item.lng ?? item.lon ?? item.longitude ?? item.mapX ?? item.x ?? item.wgs84Lon ?? item.experienceContent?.lng)

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (lat === 0 || lng === 0) return null
  return { lat, lng }
}

function getRouteDistance(route) {
  return route.reduce((sum, current, index) => {
    if (index === 0) return 0
    return sum + (calculateDistanceKm(route[index - 1].item, current.item) ?? 0)
  }, 0)
}

function getOptimizedTourDistance(items = []) {
  const mappableItems = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => getCoordinates(item))

  if (mappableItems.length !== items.length) return null
  if (mappableItems.length <= 1) return 0

  const route = mappableItems.length <= MAX_BRUTE_FORCE_SPOTS
    ? findShortestOpenRoute(mappableItems)
    : improveRouteWithTwoOpt(buildNearestNeighborRoute(mappableItems))

  return getRouteDistance(route)
}

function compareRoute(a, b) {
  return a.map(entry => entry.index).join(',').localeCompare(b.map(entry => entry.index).join(','))
}

function compareStableCourseItem(a, b) {
  const orderA = Number(a.sortOrder ?? a.order ?? Number.MAX_SAFE_INTEGER)
  const orderB = Number(b.sortOrder ?? b.order ?? Number.MAX_SAFE_INTEGER)
  if (orderA !== orderB) return orderA - orderB
  return String(a.rlteTatsNm || '').localeCompare(String(b.rlteTatsNm || ''), 'ko')
}

function swap(items, a, b) {
  const current = items[a]
  items[a] = items[b]
  items[b] = current
}

function toNumber(value) {
  if (value === null || value === undefined || value === '') return NaN
  return Number(value)
}

function toRadians(value) {
  return value * (Math.PI / 180)
}

function getComparableName(value = '') {
  return String(value)
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/경주시|경주/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .trim()
    .toLowerCase()
}

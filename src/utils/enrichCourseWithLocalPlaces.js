import { searchNearbyCafe, searchNearbyFood, searchPlacesByKeyword } from '../api/kakaoLocalApi'
import { isMealItem, isRestItem } from './course'
import { getCourseItemCoordinates } from './courseMap'
import { debugKakaoLocal } from './kakaoLocalDebug'
import { logger } from './logger'

const LOCAL_SEARCH_RADIUS = 1200
const LOCAL_SEARCH_FALLBACK_RADIUS = 2500
const LOCAL_SEARCH_SIZE = 10
const MEAL_INCLUDED_KEYWORDS = ['한식', '중식', '일식', '양식', '분식', '뷔페', '식당', '음식점', '국밥', '해장국', '찌개', '백반', '고기', '갈비', '냉면', '면', '초밥', '돈까스', '치킨', '피자']
const MEAL_EXCLUDED_KEYWORDS = ['카페', '커피', '디저트', '베이커리', '제과', '아이스크림', '빙수', '도넛', '편의점', '마트', '슈퍼', '식품판매', '건강식품', '음료', '주류']
const REST_INCLUDED_KEYWORDS = ['카페', '커피', '디저트', '베이커리', '제과', '아이스크림', '빙수', '도넛', '찻집']
const REST_EXCLUDED_KEYWORDS = ['편의점', '마트', '슈퍼', '건강식품', '주류']

export async function enrichCourseWithLocalPlaces(course = [], selectedSpot) {
  if (!course.length) return course

  debugKakaoLocal('enrich course start', {
    courseCount: course.length,
    selectedSpot: selectedSpot?.name || selectedSpot?.rlteTatsNm,
  })

  const nextCourse = [...course]
  await enrichMissingCoordinates(nextCourse, selectedSpot)
  await replaceLocalSlots(nextCourse, 'meal', selectedSpot)
  await replaceLocalSlots(nextCourse, 'rest', selectedSpot)

  return nextCourse.map((item, index) => ({
    ...item,
    order: index + 1,
  }))
}

export function hasLocalPlaceItems(course = []) {
  return course.some(item => item?.isLocalPlace || item?.isLocalSearchFallback)
}

async function enrichMissingCoordinates(course, selectedSpot) {
  const region = selectedSpot?.area || selectedSpot?.region || ''

  await Promise.all(course.map(async (item, index) => {
    if (!item || item.isScheduleSlot || item.isLocalPlace || getCourseItemCoordinates(item)) return

    const keyword = [region, item.rlteTatsNm].filter(Boolean).join(' ')
    const places = await searchPlacesByKeyword(keyword, { size: 1, label: `코스 장소 좌표 검색 실패: ${keyword}` })
    const place = places[0]
    debugKakaoLocal('coordinate search result', {
      keyword,
      resultCount: places.length,
      picked: place?.name,
    })
    if (!place?.lat || !place?.lng) return

    course[index] = {
      ...item,
      lat: place.lat,
      lng: place.lng,
      mapY: place.lat,
      mapX: place.lng,
      placeUrl: item.placeUrl || place.placeUrl,
      address: item.address || place.address,
      kakaoCategoryName: item.kakaoCategoryName || place.categoryName,
    }
  }))
}

async function replaceLocalSlots(course, slot, selectedSpot) {
  while (await replaceLocalSlot(course, slot, selectedSpot)) {
    // Keep replacing every matching schedule slot, such as lunch and dinner.
  }
}

async function replaceLocalSlot(course, slot, selectedSpot) {
  const index = course.findIndex(item => {
    if (!item || item.isLocalPlace || item.isLocalSearchFallback) return false
    return slot === 'meal' ? isMealSlot(item) : isRestSlot(item)
  })

  if (index < 0) return false

  const routeContext = findRouteContext(course, index, selectedSpot)
  const baseSpot = routeContext.previousSpot || routeContext.nextSpot || routeContext.fallbackSpot
  if (!baseSpot) return false

  const { places, place, radius } = await searchLocalPlaceForSlot(routeContext, course, slot)
  debugKakaoLocal('slot search result', {
    slot,
    baseSpot: baseSpot?.rlteTatsNm || baseSpot?.name,
    resultCount: places.length,
    picked: place?.name,
    radius,
  })
  if (!place) {
    course[index] = makeLocalSearchFallbackItem(course[index], slot, baseSpot, radius)
    return true
  }

  logger.debug(`Replace ${slot} slot with Kakao Local place:`, place.name)
  course[index] = makeLocalCourseItem(place, course[index], slot)
  return true
}

async function searchLocalPlaceForSlot(routeContext, course, slot) {
  const primaryPlaces = await searchNearbyPlacesForSlot(routeContext, slot, LOCAL_SEARCH_RADIUS)
  const primaryPlace = pickLocalPlace(primaryPlaces, course, slot, routeContext)

  if (primaryPlace) {
    return { places: primaryPlaces, place: primaryPlace, radius: LOCAL_SEARCH_RADIUS }
  }

  const fallbackPlaces = await searchNearbyPlacesForSlot(routeContext, slot, LOCAL_SEARCH_FALLBACK_RADIUS)
  return {
    places: fallbackPlaces,
    place: pickLocalPlace(fallbackPlaces, course, slot, routeContext),
    radius: LOCAL_SEARCH_FALLBACK_RADIUS,
  }
}

async function searchNearbyPlacesForSlot(routeContext, slot, radius) {
  const searchBases = getLocalSearchBases(routeContext)
  const results = await Promise.all(searchBases.map(baseSpot => searchNearbyPlaceForSlot(baseSpot, slot, radius)))
  return uniquePlaces(results.flat())
}

function searchNearbyPlaceForSlot(baseSpot, slot, radius) {
  const options = { radius, size: LOCAL_SEARCH_SIZE }
  return slot === 'meal'
    ? searchNearbyFood(baseSpot, options)
    : searchNearbyCafe(baseSpot, options)
}

function findRouteContext(course, slotIndex, selectedSpot) {
  const previousSpot = [...course.slice(0, slotIndex)].reverse().find(item =>
    item && !item.isScheduleSlot && getCourseItemCoordinates(item)
  )
  const nextSpot = course.slice(slotIndex + 1).find(item =>
    item && !item.isScheduleSlot && getCourseItemCoordinates(item)
  )
  const fallbackSpot = previousSpot || nextSpot || selectedSpot
  const fallbackCoordinates = getCourseItemCoordinates(fallbackSpot)

  return {
    previousSpot: previousSpot ? { ...previousSpot, ...getCourseItemCoordinates(previousSpot) } : null,
    nextSpot: nextSpot ? { ...nextSpot, ...getCourseItemCoordinates(nextSpot) } : null,
    fallbackSpot: fallbackCoordinates ? { ...fallbackSpot, ...fallbackCoordinates } : null,
  }
}

function getLocalSearchBases(routeContext) {
  const bases = [
    routeContext.previousSpot,
    makeMidpointSpot(routeContext.previousSpot, routeContext.nextSpot),
    routeContext.nextSpot,
    routeContext.fallbackSpot,
  ].filter(Boolean)

  return uniquePlaces(bases.map((base, index) => ({
    ...base,
    id: base.id || base.rlteTatsCd || `route-base-${index}`,
    name: base.name || base.rlteTatsNm || `route-base-${index}`,
  })))
}

function makeMidpointSpot(previousSpot, nextSpot) {
  const previousCoordinates = getCourseItemCoordinates(previousSpot)
  const nextCoordinates = getCourseItemCoordinates(nextSpot)
  if (!previousCoordinates || !nextCoordinates) return null

  return {
    id: 'route-midpoint',
    name: '동선 중간 지점',
    lat: (previousCoordinates.lat + nextCoordinates.lat) / 2,
    lng: (previousCoordinates.lng + nextCoordinates.lng) / 2,
  }
}

function pickLocalPlace(places, course, slot, routeContext) {
  const selectedNames = new Set(course.map(item => normalizeName(item?.rlteTatsNm)).filter(Boolean))

  return places
    .filter(place => {
      const name = normalizeName(place.name)
      return name && !selectedNames.has(name) && isAllowedLocalPlace(place, slot)
    })
    .map(place => ({ place, score: scoreLocalPlace(place, routeContext, slot) }))
    .sort((a, b) => a.score - b.score || getPlaceDistance(a.place) - getPlaceDistance(b.place))
    .map(({ place }) => place)[0] || null
}

function isAllowedLocalPlace(place, slot) {
  return slot === 'meal' ? isMealPlace(place) : isRestPlace(place)
}

function isMealPlace(place) {
  const text = getPlaceText(place)
  if (!text) return false
  if (hasAny(text, MEAL_EXCLUDED_KEYWORDS)) return false
  if (place.categoryGroupCode === 'FD6') return true
  return hasAny(text, MEAL_INCLUDED_KEYWORDS)
}

function isRestPlace(place) {
  const text = getPlaceText(place)
  if (!text) return false
  if (hasAny(text, REST_EXCLUDED_KEYWORDS)) return false
  if (place.categoryGroupCode === 'CE7') return true
  return hasAny(text, REST_INCLUDED_KEYWORDS)
}

function getPlaceText(place = {}) {
  return [
    place.name,
    place.category,
    place.categoryName,
    place.categoryGroupCode,
  ].filter(Boolean).join(' ')
}

function hasAny(text, keywords) {
  return keywords.some(keyword => text.includes(keyword))
}

function makeLocalCourseItem(place, fallbackItem, slot) {
  const category = slot === 'meal' ? '식사' : '휴식'
  const categoryDetail = slot === 'meal' ? '주변 식당' : '주변 카페'

  return {
    ...fallbackItem,
    rlteTatsCd: `kakao-${slot}-${place.id || place.name}`,
    rlteTatsNm: place.name,
    rlteCtgryLclsNm: category,
    rlteCtgryMclsNm: categoryDetail,
    audioSpot: null,
    experienceContent: null,
    isScheduleSlot: false,
    isLocalPlace: true,
    source: 'kakao-local',
    address: place.address,
    phone: place.phone,
    placeUrl: place.placeUrl,
    kakaoCategoryName: place.categoryName,
    kakaoCategoryGroupCode: place.categoryGroupCode,
    distance: place.distance,
    lat: place.lat,
    lng: place.lng,
    mapY: place.lat,
    mapX: place.lng,
  }
}

function makeLocalSearchFallbackItem(fallbackItem, slot, baseSpot, radius) {
  const isMeal = slot === 'meal'
  const query = [baseSpot?.rlteTatsNm || baseSpot?.name, isMeal ? '주변 식당' : '주변 카페']
    .filter(Boolean)
    .join(' ')

  return {
    ...fallbackItem,
    isLocalSearchFallback: true,
    localSearchRadius: radius,
    localSearchQuery: query,
    placeUrl: makeKakaoMapSearchUrl(query),
  }
}

function makeKakaoMapSearchUrl(query) {
  if (!query) return ''
  return `https://map.kakao.com/link/search/${encodeURIComponent(query)}`
}

function scoreLocalPlace(place, routeContext, slot) {
  const previousCoordinates = getCourseItemCoordinates(routeContext?.previousSpot)
  const nextCoordinates = getCourseItemCoordinates(routeContext?.nextSpot)
  const placeCoordinates = getCourseItemCoordinates(place)
  if (!placeCoordinates) return Number.MAX_SAFE_INTEGER

  if (slot === 'rest' && previousCoordinates) {
    const previousDistance = calculateDistanceKm(previousCoordinates, placeCoordinates)
    if (!nextCoordinates) return previousDistance

    const originalDistance = calculateDistanceKm(previousCoordinates, nextCoordinates)
    const previousToPlaceDistance = calculateDistanceKm(previousCoordinates, placeCoordinates)
    const placeToNextDistance = calculateDistanceKm(placeCoordinates, nextCoordinates)
    const detourDistance = previousToPlaceDistance + placeToNextDistance - originalDistance

    return previousDistance + (Number.isFinite(detourDistance) ? detourDistance * 0.4 : 0)
  }

  if (previousCoordinates && nextCoordinates) {
    const originalDistance = calculateDistanceKm(previousCoordinates, nextCoordinates)
    const previousToPlaceDistance = calculateDistanceKm(previousCoordinates, placeCoordinates)
    const placeToNextDistance = calculateDistanceKm(placeCoordinates, nextCoordinates)
    const detourDistance = previousToPlaceDistance + placeToNextDistance - originalDistance

    return Number.isFinite(detourDistance) ? detourDistance : Number.MAX_SAFE_INTEGER
  }

  const baseCoordinates = previousCoordinates || nextCoordinates || getCourseItemCoordinates(routeContext?.fallbackSpot)
  if (!baseCoordinates) return Number.MAX_SAFE_INTEGER
  return calculateDistanceKm(baseCoordinates, placeCoordinates)
}

function calculateDistanceKm(a, b) {
  if (!isValidCoordinatePair(a) || !isValidCoordinatePair(b)) return Number.MAX_SAFE_INTEGER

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

function isValidCoordinatePair(value) {
  if (!value) return false
  const lat = Number(value.lat)
  const lng = Number(value.lng)
  return Number.isFinite(lat) && Number.isFinite(lng)
}

function getPlaceDistance(place) {
  const distance = Number(place?.distance)
  return Number.isFinite(distance) ? distance : Number.MAX_SAFE_INTEGER
}

function uniquePlaces(places = []) {
  const seen = new Set()

  return places.filter(place => {
    const key = normalizeName(place?.id || `${place?.name}:${place?.address || place?.lat}:${place?.lng}`)
    if (!key || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function normalizeName(value = '') {
  return String(value).replace(/\s+/g, '').trim()
}

function toRadians(value) {
  return value * (Math.PI / 180)
}

function isMealSlot(item) {
  return ['점심', '저녁'].includes(item.timeLabel) || (item.isScheduleSlot && isMealItem(item)) || isMealItem(item)
}

function isRestSlot(item) {
  return item.timeLabel === '휴식' || (item.isScheduleSlot && isRestItem(item)) || isRestItem(item)
}

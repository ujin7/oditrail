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

  const baseSpot = findSearchBaseSpot(course, index, selectedSpot)
  if (!baseSpot) return false

  const { places, place, radius } = await searchLocalPlaceForSlot(baseSpot, course, slot)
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

async function searchLocalPlaceForSlot(baseSpot, course, slot) {
  const primaryPlaces = await searchNearbyPlaceForSlot(baseSpot, slot, LOCAL_SEARCH_RADIUS)
  const primaryPlace = pickLocalPlace(primaryPlaces, course, slot)

  if (primaryPlace) {
    return { places: primaryPlaces, place: primaryPlace, radius: LOCAL_SEARCH_RADIUS }
  }

  const fallbackPlaces = await searchNearbyPlaceForSlot(baseSpot, slot, LOCAL_SEARCH_FALLBACK_RADIUS)
  return {
    places: fallbackPlaces,
    place: pickLocalPlace(fallbackPlaces, course, slot),
    radius: LOCAL_SEARCH_FALLBACK_RADIUS,
  }
}

function searchNearbyPlaceForSlot(baseSpot, slot, radius) {
  const options = { radius, size: LOCAL_SEARCH_SIZE }
  return slot === 'meal'
    ? searchNearbyFood(baseSpot, options)
    : searchNearbyCafe(baseSpot, options)
}

function findSearchBaseSpot(course, slotIndex, selectedSpot) {
  const previousSpot = [...course.slice(0, slotIndex)].reverse().find(item =>
    item && !item.isScheduleSlot && getCourseItemCoordinates(item)
  )
  const base = previousSpot || selectedSpot
  const coordinates = getCourseItemCoordinates(base)

  return coordinates ? { ...base, ...coordinates } : null
}

function pickLocalPlace(places, course, slot) {
  const selectedNames = new Set(course.map(item => normalizeName(item?.rlteTatsNm)).filter(Boolean))

  return places.find(place => {
    const name = normalizeName(place.name)
    return name && !selectedNames.has(name) && isAllowedLocalPlace(place, slot)
  }) || null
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

function normalizeName(value = '') {
  return String(value).replace(/\s+/g, '').trim()
}

function isMealSlot(item) {
  return ['점심', '저녁'].includes(item.timeLabel) || (item.isScheduleSlot && isMealItem(item)) || isMealItem(item)
}

function isRestSlot(item) {
  return item.timeLabel === '휴식' || (item.isScheduleSlot && isRestItem(item)) || isRestItem(item)
}

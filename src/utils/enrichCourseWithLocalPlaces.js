import { searchNearbyCafe, searchNearbyFood, searchPlacesByKeyword } from '../api/kakaoLocalApi'
import { isMealItem, isRestItem } from './course'
import { getCourseItemCoordinates } from './courseMap'
import { debugKakaoLocal } from './kakaoLocalDebug'
import { logger } from './logger'

const LOCAL_SEARCH_RADIUS = 1200
const LOCAL_SEARCH_SIZE = 5

export async function enrichCourseWithLocalPlaces(course = [], selectedSpot) {
  if (!course.length) return course

  debugKakaoLocal('enrich course start', {
    courseCount: course.length,
    selectedSpot: selectedSpot?.name || selectedSpot?.rlteTatsNm,
  })

  const nextCourse = [...course]
  await enrichMissingCoordinates(nextCourse, selectedSpot)
  await replaceLocalSlot(nextCourse, 'meal', selectedSpot)
  await replaceLocalSlot(nextCourse, 'rest', selectedSpot)

  return nextCourse.map((item, index) => ({
    ...item,
    order: index + 1,
  }))
}

export function hasLocalPlaceItems(course = []) {
  return course.some(item => item?.isLocalPlace)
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

async function replaceLocalSlot(course, slot, selectedSpot) {
  const index = course.findIndex(item => {
    if (!item || item.isLocalPlace) return false
    return slot === 'meal' ? isLunchSlot(item) : isRestSlot(item)
  })

  if (index < 0) return

  const baseSpot = findSearchBaseSpot(course, index, selectedSpot)
  if (!baseSpot) return

  const places = slot === 'meal'
    ? await searchNearbyFood(baseSpot, { radius: LOCAL_SEARCH_RADIUS, size: LOCAL_SEARCH_SIZE })
    : await searchNearbyCafe(baseSpot, { radius: LOCAL_SEARCH_RADIUS, size: LOCAL_SEARCH_SIZE })

  const place = pickLocalPlace(places, course)
  debugKakaoLocal('slot search result', {
    slot,
    baseSpot: baseSpot?.rlteTatsNm || baseSpot?.name,
    resultCount: places.length,
    picked: place?.name,
  })
  if (!place) return

  logger.debug(`Replace ${slot} slot with Kakao Local place:`, place.name)
  course[index] = makeLocalCourseItem(place, course[index], slot)
}

function findSearchBaseSpot(course, slotIndex, selectedSpot) {
  const previousSpot = [...course.slice(0, slotIndex)].reverse().find(item =>
    item && !item.isScheduleSlot && getCourseItemCoordinates(item)
  )
  const base = previousSpot || selectedSpot
  const coordinates = getCourseItemCoordinates(base)

  return coordinates ? { ...base, ...coordinates } : null
}

function pickLocalPlace(places, course) {
  const selectedNames = new Set(course.map(item => normalizeName(item?.rlteTatsNm)).filter(Boolean))

  return places.find(place => {
    const name = normalizeName(place.name)
    return name && !selectedNames.has(name)
  }) || null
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

function normalizeName(value = '') {
  return String(value).replace(/\s+/g, '').trim()
}

function isLunchSlot(item) {
  return item.timeLabel === '점심' || (item.isScheduleSlot && isMealItem(item)) || isMealItem(item)
}

function isRestSlot(item) {
  return item.timeLabel === '휴식' || (item.isScheduleSlot && isRestItem(item)) || isRestItem(item)
}

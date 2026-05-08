import { withFallback } from '../utils/errors'
import { debugKakaoLocal } from '../utils/kakaoLocalDebug'
import { logger } from '../utils/logger'

const KAKAO_LOCAL_BASE = 'https://dapi.kakao.com/v2/local/search'
const DEFAULT_RADIUS = 1500
const DEFAULT_SIZE = 10
const MAX_RADIUS = 20000

export const KAKAO_CATEGORY_GROUPS = {
  FOOD: 'FD6',
  CAFE: 'CE7',
  TOUR: 'AT4',
}

export async function searchPlacesByKeyword(keyword, options = {}) {
  const query = String(keyword || '').trim()
  if (!query) return []
  const centered = hasCoordinates(options)

  return requestKakaoLocal('/keyword.json', {
    query,
    category_group_code: options.categoryGroupCode,
    x: centered ? getLng(options) : undefined,
    y: centered ? getLat(options) : undefined,
    radius: centered ? normalizeRadius(options.radius) : undefined,
    page: options.page || 1,
    size: options.size || DEFAULT_SIZE,
    sort: options.sort || (centered ? 'distance' : 'accuracy'),
  }, options.label || `카카오 로컬 키워드 검색 실패: ${query}`)
}

export async function searchPlacesByCategory(categoryGroupCode, options = {}) {
  if (!categoryGroupCode || !hasCoordinates(options)) return []

  return requestKakaoLocal('/category.json', {
    category_group_code: categoryGroupCode,
    x: getLng(options),
    y: getLat(options),
    radius: normalizeRadius(options.radius),
    page: options.page || 1,
    size: options.size || DEFAULT_SIZE,
    sort: options.sort || 'distance',
  }, options.label || `카카오 로컬 카테고리 검색 실패: ${categoryGroupCode}`)
}

export async function searchNearbyFood(baseSpot, options = {}) {
  return searchPlacesByCategory(KAKAO_CATEGORY_GROUPS.FOOD, {
    ...options,
    ...getSpotCoordinates(baseSpot),
    label: options.label || '주변 식당 검색 실패',
  })
}

export async function searchNearbyCafe(baseSpot, options = {}) {
  return searchPlacesByCategory(KAKAO_CATEGORY_GROUPS.CAFE, {
    ...options,
    ...getSpotCoordinates(baseSpot),
    label: options.label || '주변 카페 검색 실패',
  })
}

export async function searchNearbyPlacesByKeywords(baseSpot, keywords = [], options = {}) {
  const coordinates = getSpotCoordinates(baseSpot)
  if (!hasCoordinates(coordinates)) return []

  const searches = keywords
    .map(keyword => String(keyword || '').trim())
    .filter(Boolean)
    .map(keyword => searchPlacesByKeyword(keyword, {
      ...options,
      ...coordinates,
      label: `주변 장소 검색 실패: ${keyword}`,
    }))

  const results = await Promise.all(searches)
  return uniquePlaces(results.flat())
}

async function requestKakaoLocal(path, params, errorLabel) {
  return withFallback(async () => {
    const restKey = import.meta.env.VITE_KAKAO_REST_API_KEY?.trim()
    if (!restKey) {
      debugKakaoLocal('missing REST API key', { path })
      logger.debug('Kakao Local REST API key is missing.')
      return []
    }

    const url = `${KAKAO_LOCAL_BASE}${path}?${createSearchParams(params)}`
    debugKakaoLocal('request', {
      path,
      hasKey: Boolean(restKey),
      query: params.query,
      categoryGroupCode: params.category_group_code,
      hasCoordinates: Boolean(params.x && params.y),
      radius: params.radius,
      size: params.size,
      sort: params.sort,
    })

    const response = await fetch(url, {
      headers: {
        Authorization: `KakaoAK ${restKey}`,
      },
    })

    if (!response.ok) {
      const error = new Error(`Kakao Local API 요청 실패: HTTP ${response.status}`)
      error.status = response.status
      throw error
    }

    const data = await response.json()
    debugKakaoLocal('response', {
      path,
      count: data.documents?.length || 0,
    })
    return (data.documents || []).map(normalizeKakaoPlace)
  }, [], errorLabel)
}

function createSearchParams(params) {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    searchParams.set(key, String(value))
  })

  return searchParams
}

function normalizeKakaoPlace(place) {
  const lat = toNumber(place.y)
  const lng = toNumber(place.x)

  return {
    id: place.id,
    name: place.place_name,
    title: place.place_name,
    category: place.category_group_name || place.category_name,
    categoryGroupCode: place.category_group_code,
    categoryName: place.category_name,
    address: place.road_address_name || place.address_name,
    roadAddress: place.road_address_name,
    addressName: place.address_name,
    phone: place.phone,
    placeUrl: place.place_url,
    distance: toNumber(place.distance),
    lat,
    lng,
    mapY: lat,
    mapX: lng,
    source: 'kakao-local',
  }
}

function uniquePlaces(places) {
  const seen = new Set()

  return places.filter(place => {
    const key = place.id || `${place.name}:${place.address}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function getSpotCoordinates(spot) {
  return {
    lat: spot?.lat ?? spot?.latitude ?? spot?.mapY ?? spot?.y ?? spot?.wgs84Lat ?? spot?.experienceContent?.lat,
    lng: spot?.lng ?? spot?.lon ?? spot?.longitude ?? spot?.mapX ?? spot?.x ?? spot?.wgs84Lon ?? spot?.experienceContent?.lng,
  }
}

function hasCoordinates(value) {
  return Number.isFinite(toNumber(getLat(value))) && Number.isFinite(toNumber(getLng(value)))
}

function getLat(value) {
  return value?.lat ?? value?.latitude ?? value?.mapY ?? value?.y
}

function getLng(value) {
  return value?.lng ?? value?.lon ?? value?.longitude ?? value?.mapX ?? value?.x
}

function normalizeRadius(radius) {
  const value = Number(radius || DEFAULT_RADIUS)
  if (!Number.isFinite(value)) return DEFAULT_RADIUS
  return Math.min(Math.max(Math.round(value), 1), MAX_RADIUS)
}

function toNumber(value) {
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

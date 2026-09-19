import { findAudioSpot, findPlayableAudioSpot } from '../api/audioSpots'

const CATEGORY_KEYWORDS = {
  historyCulture: ['역사', '문화', '사찰', '왕릉', '유적', '박물관', '한옥', '신라'],
  natureWalk: ['자연', '숲', '산', '바다', '호수', '공원', '전망대', '길'],
  food: ['막걸리', '도다리', '음식', '미식', '맛집', '식당'],
  nightMood: ['월지', '월정교', '야경', '보문정', '황리단길', '연못', '반영'],
  activity: ['체험', '파크', '포토존', '놀이'],
}

const MAX_COURSE_ITEMS = 7
const TIME_LABELS = ['오전', '점심', '오후', '휴식', '오후', '저녁', '마무리']

export function generateCourse(selectedSpot, relatedItems = [], spotItems = [], options = {}) {
  const fallbackItems = uniqueByName(spotItems).map(item => normalizeItem(item))
  const items = uniqueByName([...fallbackItems, ...relatedItems])
  return createDayCourse(items, selectedSpot, options)
}

function createDayCourse(items = [], selectedSpot, options = {}) {
  const selected = makeSelectedItem(selectedSpot)
  if (!selected) return []

  const selectedItems = [withTimeLabel(selected, '오전')]
  const baseSpot = selected
  const candidates = uniqueByName(items).filter(item => item.rlteTatsNm)
  const preferredSpots = getPreferredCourseItems(selectedSpot, selected)

  const lunch = makeScheduleItem('meal', '점심 식사', '식사', selectedSpot?.area)
  selectedItems.push(withTimeLabel(lunch, '점심'))

  appendPreferredSpot(selectedItems, preferredSpots, '오후')

  const afternoonFirst = pickBestSpot(candidates, 'tour', selectedItems, baseSpot)
  if (afternoonFirst) selectedItems.push(withTimeLabel(afternoonFirst, '오후'))

  const rest = makeScheduleItem('rest', '휴식 / 카페', '휴식', selectedSpot?.area)
  selectedItems.push(withTimeLabel(rest, '휴식'))

  appendPreferredSpot(selectedItems, preferredSpots, '오후')

  const afternoonSecond = pickBestSpot(candidates, 'tour', selectedItems, baseSpot)
  if (afternoonSecond) selectedItems.push(withTimeLabel(afternoonSecond, '오후'))

  const dinner = makeScheduleItem('dinner', '저녁 식사', '식사', selectedSpot?.area)
  selectedItems.push(withTimeLabel(dinner, '저녁'))

  const evening = pickBestSpot(candidates, 'evening', selectedItems, baseSpot)
  if (evening) selectedItems.push(withTimeLabel(evening, '마무리'))

  while (selectedItems.length < 4) {
    const next = pickBestSpot(candidates, 'fill', selectedItems, baseSpot)
    if (!next) break
    selectedItems.push(withTimeLabel(next, TIME_LABELS[selectedItems.length] || '마무리'))
  }

  if (selectedItems.length < 4 && options.allowScheduleFill !== false) {
    selectedItems.push(withTimeLabel(makeScheduleItem('walk', '주변 산책', '관광지', selectedSpot?.area), '마무리'))
  }

  return attachTimeLabels(selectedItems.slice(0, MAX_COURSE_ITEMS))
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

function pickBestSpot(candidates, slot, selectedItems, baseSpot) {
  const selectedNames = new Set(
    selectedItems
      .flatMap(item => [item?.rlteTatsNm, ...(item?.excludedNames || [])])
      .map(getComparableName)
      .filter(Boolean)
  )

  return candidates
    .filter(item => item?.rlteTatsNm && !selectedNames.has(getComparableName(item.rlteTatsNm)))
    .map(item => ({ item, score: scoreSpot(item, slot, selectedItems, baseSpot) }))
    .filter(({ score }) => score > -Infinity)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item)[0] || null
}

function attachTimeLabels(course) {
  return course
    .filter(Boolean)
    .map((item, idx) => {
      const publicItem = { ...item }
      delete publicItem.excludedNames
      return {
        ...publicItem,
        order: idx + 1,
        timeLabel: item.timeLabel || TIME_LABELS[idx] || `${idx + 1}번째 장소`,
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
  if (item.rlteTatsNm) {
    return {
      ...item,
      rlteTatsCd: item.rlteTatsCd || item.tAtsCd || item.contentid || item.id || item.rlteTatsNm,
      audioSpot: item.audioSpot || findAudioSpot(item.rlteTatsNm),
    }
  }

  const name = item.tAtsNm || item.title || item.name || ''
  return {
    ...item,
    rlteTatsCd: item.tAtsCd || item.contentid || item.id || name,
    rlteTatsNm: name,
    rlteCtgryLclsNm: item.rlteCtgryLclsNm || item.category || '관광지',
    rlteCtgryMclsNm: item.rlteCtgryMclsNm || item.areaNm || item.signguNm || '지역 관광지',
    audioSpot: item.audioSpot || findAudioSpot(name),
  }
}

function makeSelectedItem(selectedSpot) {
  const auxiliary = selectedSpot?.auxiliarySpot
  const name = auxiliary?.name || selectedSpot?.name
  const coordinateSource = auxiliary || selectedSpot
  const audioSpot = auxiliary ? findAudioSpot(name) : selectedSpot.audioSpot || findAudioSpot(name)
  if (!name) return null

  return {
    ...selectedSpot,
    rlteTatsCd: `selected-${name}`,
    rlteTatsNm: name,
    rlteCtgryLclsNm: auxiliary ? 'auxiliary' : '관광지',
    rlteCtgryMclsNm: auxiliary?.area || selectedSpot.area,
    audioSpot,
    experienceContent: selectedSpot.experienceContent || null,
    excludedNames: [selectedSpot.name, auxiliary?.name].filter(Boolean),
    ...getCoordinateFields(coordinateSource),
  }
}

function getPreferredCourseItems(selectedSpot, selected) {
  const selectedNames = new Set([
    selected?.rlteTatsNm,
    selectedSpot?.name,
    selectedSpot?.auxiliarySpot?.name,
  ].map(getComparableName).filter(Boolean))

  return uniqueByName(selectedSpot?.selectedSpots || [])
    .filter(item => item.rlteTatsNm && !selectedNames.has(getComparableName(item.rlteTatsNm)))
    .map(item => ({
      ...item,
      rlteCtgryLclsNm: item.rlteCtgryLclsNm || 'auxiliary',
      isUserSelected: true,
    }))
}

function appendPreferredSpot(selectedItems, preferredSpots, timeLabel) {
  if (selectedItems.length >= MAX_COURSE_ITEMS) return

  const selectedNames = new Set(selectedItems.map(item => getComparableName(item?.rlteTatsNm)).filter(Boolean))
  const next = preferredSpots.find(item => !selectedNames.has(getComparableName(item.rlteTatsNm)))
  if (!next) return

  selectedItems.push(withTimeLabel(next, timeLabel))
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

function scoreSpot(item, slot, selectedItems, baseSpot) {
  const categories = classifySpot(item)
  const baseCategories = classifySpot(baseSpot)
  const text = getSearchText(item)
  let score = 0

  if (slot === 'lunch' && !categories.includes('food')) return -Infinity
  if (slot === 'rest' && !isCafeOrRest(item)) return -Infinity
  if (slot === 'evening' && !categories.includes('nightMood')) return -Infinity
  if (slot === 'tour' && (categories.includes('food') || isCafeOrRest(item))) return -Infinity

  if (isSameArea(item, baseSpot)) score += 30
  if (!hasCategoryOverlap(categories, baseCategories)) score += 20
  if (findPlayableAudioSpot(item.rlteTatsNm)) score += 20
  if (item.experienceContent) score += 20
  if (slot === 'lunch' && categories.includes('food')) score += 30
  if (slot === 'rest' && isCafeOrRest(item)) score += 30
  if (slot === 'evening' && categories.includes('nightMood')) score += 30

  const distanceScore = getDistanceScore(item, selectedItems, baseSpot)
  if (distanceScore !== null) {
    score += distanceScore
  } else {
    score += getKeywordFallbackScore(item, baseSpot, categories, text)
  }

  if (categories.includes('tour')) score += 8
  if (categories.includes('historyCulture') || categories.includes('natureWalk')) score += 6
  if (slot === 'fill' && (categories.includes('food') || isCafeOrRest(item))) score -= 15

  return score
}

function withTimeLabel(item, timeLabel) {
  return item ? { ...item, timeLabel } : item
}

function mergeCourseItem(current, next) {
  return {
    ...current,
    ...getCoordinateFields(next, current),
    experienceContent: current.experienceContent || next.experienceContent,
    audioSpot: current.audioSpot || next.audioSpot,
  }
}

function getCoordinateFields(primary = {}, fallback = {}) {
  return {
    mapX: primary.mapX ?? fallback.mapX,
    mapY: primary.mapY ?? fallback.mapY,
    lat: primary.lat ?? fallback.lat,
    lng: primary.lng ?? fallback.lng,
    latitude: primary.latitude ?? fallback.latitude,
    longitude: primary.longitude ?? fallback.longitude,
    wgs84Lat: primary.wgs84Lat ?? fallback.wgs84Lat,
    wgs84Lon: primary.wgs84Lon ?? fallback.wgs84Lon,
  }
}

function getDistanceScore(item, selectedItems, baseSpot) {
  const referenceSpot = [...selectedItems].reverse().find(getCoordinates) || baseSpot
  const distanceKm = calculateDistanceKm(referenceSpot, item)
  if (distanceKm === null) return null
  if (distanceKm <= 1) return 25
  if (distanceKm <= 3) return 20
  if (distanceKm <= 7) return 14
  if (distanceKm <= 15) return 8
  return 2
}

function getKeywordFallbackScore(item, baseSpot, categories, text) {
  let score = 0

  if (isSameArea(item, baseSpot)) score += 10
  if (baseSpot?.rlteCtgryMclsNm && text.includes(String(baseSpot.rlteCtgryMclsNm))) score += 8
  if (baseSpot?.rlteTatsNm) {
    const baseTokens = tokenize(baseSpot.rlteTatsNm)
    score += Math.min(baseTokens.filter(token => text.includes(token)).length * 4, 12)
  }
  if (categories.some(category => category !== 'other')) score += 5

  return score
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

function hasCategoryOverlap(a, b) {
  return a.some(category => b.includes(category))
}

function getCoordinates(item = {}) {
  const lat = toNumber(item.lat ?? item.latitude ?? item.mapY ?? item.y ?? item.wgs84Lat)
  const lng = toNumber(item.lng ?? item.lon ?? item.longitude ?? item.mapX ?? item.x ?? item.wgs84Lon)

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (lat === 0 || lng === 0) return null
  return { lat, lng }
}

function toNumber(value) {
  if (value === null || value === undefined || value === '') return NaN
  return Number(value)
}

function toRadians(value) {
  return value * (Math.PI / 180)
}

function tokenize(value = '') {
  return String(value)
    .split(/[\s·,/()-]+/)
    .map(token => token.trim())
    .filter(token => token.length >= 2)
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

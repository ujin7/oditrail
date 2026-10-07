import { getLocalStorage, readJsonStorage, writeJsonStorage } from './storage'

export const COURSE_CATEGORY_LABELS = {
  관광지: '관광',
  식사: '식사',
  휴식: '휴식',
  음식: '음식',
  숙박: '숙박',
  auxiliary: '선택 관광지',
}

export function getCourseCategoryLabel(category) {
  return COURSE_CATEGORY_LABELS[category] || category || ''
}

export function getCourseItemId(item) {
  return item?.rlteTatsCd || `${item?.order}-${item?.rlteTatsNm}`
}

export function makeCourseProgressKey(spot, date, progressKey = '') {
  if (progressKey) return `courseProgress:${progressKey}`
  return `courseProgress:${spot?.name || 'unknown'}:${date?.baseYmd || 'no-date'}`
}

export function readCourseProgress(key) {
  return readJsonStorage(getLocalStorage(), key, {})
}

export function writeCourseProgress(key, value) {
  writeJsonStorage(getLocalStorage(), key, value)
}

export function completeCourseItem({ item, spot, date, progressKey: tripProgressKey = '' }) {
  const progressKey = makeCourseProgressKey(spot, date, tripProgressKey)
  const itemId = getCourseItemId(item)
  const nextProgress = { ...readCourseProgress(progressKey), [itemId]: true }

  writeCourseProgress(progressKey, nextProgress)
  return nextProgress
}

export function isMealItem(item) {
  return item?.rlteCtgryLclsNm === '식사' || item?.rlteCtgryLclsNm === '음식'
}

export function isRestItem(item) {
  return item?.rlteCtgryLclsNm === '휴식'
}

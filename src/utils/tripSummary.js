import { findPlayableAudioSpot } from '../api/audioSpots'
import { formatDateYmd } from './congestion'
import { getCourseCategoryLabel, isMealItem, isRestItem } from './course'

export function getTripDisplaySummary(trip) {
  const course = trip?.course || []
  const spots = getTripSpots(trip)
  const summaryItems = course.length > 0 ? course : spots
  const scheduleCount = summaryItems.filter(item => isScheduleItem(item)).length
  const totalCount = summaryItems.length
  const audioCount = summaryItems.filter(item => findPlayableAudioSpot(getItemName(item))).length

  return {
    title: getTripTitle(trip, spots),
    dateLabel: getTripDateLabel(trip),
    totalCount,
    tourSpotCount: Math.max(totalCount - scheduleCount, 0),
    scheduleCount,
    audioCount,
    representativeNames: getRepresentativeSpotNames(spots),
  }
}

export function getTripSpots(trip) {
  if (trip?.spots?.length) return trip.spots

  return (trip?.course || []).map(item => ({
    id: item.rlteTatsCd || item.rlteTatsNm,
    name: item.rlteTatsNm,
    category: item.rlteCtgryLclsNm,
    timeLabel: item.timeLabel,
    isScheduleSlot: item.isScheduleSlot,
  }))
}

export function getSummaryItemLabel(item) {
  if (isScheduleItem(item)) return '일정'
  if (findPlayableAudioSpot(getItemName(item))) return '오디오'
  return getCourseCategoryLabel(getItemCategory(item)) || '관광'
}

export function getCourseItemTone(item) {
  if (isMealItem(item) || getItemCategory(item) === '식사' || getItemCategory(item) === '음식') {
    return 'bg-orange-50 text-orange-600'
  }
  if (isRestItem(item) || getItemCategory(item) === '휴식') return 'bg-sky-50 text-sky-600'
  if (isScheduleItem(item)) return 'bg-gray-100 text-gray-500'
  if (findPlayableAudioSpot(getItemName(item))) return 'bg-emerald-50 text-emerald-600'
  return 'bg-gray-100 text-gray-500'
}

export function getTripDateLabel(trip) {
  const value = trip?.date?.baseYmd || (typeof trip?.date === 'string' ? trip.date : '')
  return value ? formatDateYmd(value) : ''
}

function getTripTitle(trip, spots) {
  return trip?.title || trip?.spot?.name || spots[0]?.name || spots[0]?.rlteTatsNm || 'OdiTrail 여행'
}

function getRepresentativeSpotNames(spots, limit = 3) {
  return spots
    .map(getItemName)
    .filter(Boolean)
    .slice(0, limit)
}

function isScheduleItem(item) {
  return isMealItem(item) || isRestItem(item) || item?.isScheduleSlot
}

function getItemName(item) {
  return item?.name || item?.rlteTatsNm || ''
}

function getItemCategory(item) {
  return item?.category || item?.rlteCtgryLclsNm || ''
}

import { findPlayableAudioSpot, hasPlayableAudioUrl } from '../api/audioSpots'
import { formatDateYmd } from './congestion'
import { getCourseCategoryLabel, isMealItem, isRestItem } from './course'
import { getAudioUrl } from './audioUrl'
import { hasReflection } from './reflection'
import { getDisplayCourseItemName, getDisplaySpotName } from './spotName'

export function getTripDisplaySummary(trip) {
  const course = trip?.course || []
  const spots = getTripSpots(trip)
  const summaryItems = course.length > 0 ? course : spots
  const scheduleCount = summaryItems.filter(item => isScheduleItem(item)).length
  const totalCount = summaryItems.length
  const audioCount = summaryItems.filter(hasCourseItemAudioGuide).length

  return {
    title: getTripTitleDisplay(trip, spots),
    dateLabel: getTripDateLabel(trip),
    totalCount,
    tourSpotCount: Math.max(totalCount - scheduleCount, 0),
    scheduleCount,
    audioCount,
    representativeNames: getRepresentativeSpotNames(spots, trip?.spot?.area),
  }
}

export function getTripSpots(trip) {
  if (trip?.spots?.length) return trip.spots

  return (trip?.course || []).map(item => ({
    id: item.rlteTatsCd || item.rlteTatsNm,
    name: item.rlteTatsNm,
    category: item.rlteCtgryLclsNm,
    categoryGroupCode: item.categoryGroupCode,
    detail_image_urls: item.detail_image_urls,
    detail_images: item.detail_images,
    experienceContent: item.experienceContent,
    firstimage: item.firstimage,
    firstImage: item.firstImage,
    hero_url: item.hero_url,
    heroUrl: item.heroUrl,
    image_url: item.image_url,
    imageUrl: item.imageUrl,
    kakaoCategoryGroupCode: item.kakaoCategoryGroupCode,
    kakaoCategoryName: item.kakaoCategoryName,
    rlteCtgryLclsNm: item.rlteCtgryLclsNm,
    rlteCtgryMclsNm: item.rlteCtgryMclsNm,
    rlteTatsCd: item.rlteTatsCd,
    rlteTatsNm: item.rlteTatsNm,
    thumbnail_url: item.thumbnail_url,
    thumbnailUrl: item.thumbnailUrl,
    timeLabel: item.timeLabel,
    isScheduleSlot: item.isScheduleSlot,
    tourist_spot_images: item.tourist_spot_images,
  }))
}

export function countReflectionItems(reflection) {
  if (!hasReflection(reflection)) return 0
  return [reflection?.mood, reflection?.favoriteSpotName, reflection?.note].filter(Boolean).length
}

export function hasCourseItemAudioGuide(item) {
  return Boolean(
    getAudioUrl(item) ||
    hasPlayableAudioUrl(item?.audioSpot) ||
    findPlayableAudioSpot(item)
  )
}

export function getSummaryItemLabel(item) {
  if (isMealLikeItem(item)) return '식사'
  if (isRestLikeItem(item)) return '휴식'
  if (item?.isScheduleSlot) return '일정'
  if (hasCourseItemAudioGuide(item)) return '오디오'
  return getCourseCategoryLabel(getItemCategory(item)) || '관광'
}

export function getCourseItemTone(item) {
  if (isMealLikeItem(item)) return 'bg-orange-50 text-orange-600'
  if (isRestLikeItem(item)) return 'bg-sky-50 text-sky-600'
  if (isScheduleItem(item)) return 'bg-gray-100 text-gray-500'
  if (hasCourseItemAudioGuide(item)) return 'bg-emerald-50 text-emerald-600'
  return 'bg-gray-100 text-gray-500'
}

export function getTripDateLabel(trip) {
  const value = trip?.date?.baseYmd || (typeof trip?.date === 'string' ? trip.date : '')
  return value ? formatDateYmd(value) : ''
}

function getTripTitle(trip, spots) {
  return trip?.title || trip?.spot?.name || spots[0]?.name || spots[0]?.rlteTatsNm || 'OdiTrail 여행'
}

function getTripTitleDisplay(trip, spots) {
  if (trip?.title) return trip.title
  return getDisplaySpotName(getTripTitle(trip, spots), trip?.spot?.area)
}

function getRepresentativeSpotNames(spots, regionName = '', limit = 3) {
  return spots
    .map(item => getDisplayCourseItemName(item, regionName) || getItemName(item))
    .filter(Boolean)
    .slice(0, limit)
}

function isScheduleItem(item) {
  return isMealLikeItem(item) || isRestLikeItem(item) || item?.isScheduleSlot
}

function getItemName(item) {
  return item?.name || item?.rlteTatsNm || ''
}

function getItemCategory(item) {
  return item?.category || item?.rlteCtgryLclsNm || ''
}

function isMealLikeItem(item) {
  const category = getItemCategory(item)
  return item?.timeLabel === '점심' || isMealItem(item) || category === '식사' || category === '음식'
}

function isRestLikeItem(item) {
  const category = getItemCategory(item)
  return item?.timeLabel === '휴식' || isRestItem(item) || category === '휴식'
}

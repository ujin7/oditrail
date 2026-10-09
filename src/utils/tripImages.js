import fallbackGyeongjuImage from '../assets/home/hero-gyeongju.webp'
import fallbackCafeImage from '../assets/fallback/oditrail_cafe_fallback.webp'
import fallbackRestaurantImage from '../assets/fallback/oditrail_restaurant_fallback.webp'
import { getImageUrl } from './audioUrl'
import { isMealItem, isRestItem } from './course'

export function getTripHeroImage(trip) {
  return getBestImageUrl([
    trip?.hero_url,
    trip?.heroUrl,
    trip?.spot?.hero_url,
    trip?.spot?.heroUrl,
    trip?.spot?.experienceContent?.hero_url,
    ...(trip?.course || []).map(item => item?.hero_url || item?.heroUrl || item?.experienceContent?.hero_url),
    trip?.thumbnail_url,
    trip?.thumbnailUrl,
    trip?.spot?.thumbnail_url,
    trip?.spot?.thumbnailUrl,
    trip?.spot?.imageUrl,
    ...(trip?.course || []).map(item => getCourseItemImage(item)),
  ])
}

export function getCourseItemImage(item) {
  return getBestImageUrl([
    item?.hero_url,
    item?.heroUrl,
    item?.thumbnail_url,
    item?.thumbnailUrl,
    item?.image_url,
    item?.imageUrl,
    item?.firstimage,
    item?.firstImage,
    item?.experienceContent?.hero_url,
    item?.experienceContent?.thumbnail_url,
    item?.experienceContent?.image_url,
    ...(item?.tourist_spot_images || []).map(image => image?.image_url),
    ...(item?.detail_images || []).map(image => image?.image_url),
    ...(item?.detail_image_urls || []),
  ])
}

export function getCourseItemThumbnail(item) {
  return getCourseItemThumbnailInfo(item).url
}

export function getCourseItemThumbnailInfo(item) {
  const realImageUrl = getCourseItemImage(item)
  if (realImageUrl) {
    return {
      url: realImageUrl,
      isFallback: false,
    }
  }

  const fallbackImageUrl = getCourseItemFallbackThumbnail(item)
  return {
    url: fallbackImageUrl,
    isFallback: Boolean(fallbackImageUrl),
  }
}

export function getCourseItemFallbackThumbnail(item) {
  if (isCafeLikeItem(item)) return fallbackCafeImage
  if (isMealLikeItem(item)) return fallbackRestaurantImage
  return ''
}

export function getTripFallbackImage() {
  return fallbackGyeongjuImage
}

function getBestImageUrl(candidates) {
  for (const candidate of candidates.flat().filter(Boolean)) {
    const imageUrl = getImageUrl(candidate)
    if (imageUrl) return imageUrl
  }

  return ''
}

function isMealLikeItem(item = {}) {
  const groupCode = item.kakaoCategoryGroupCode || item.categoryGroupCode
  if (groupCode === 'FD6' || isMealItem(item)) return true

  return /\uC2DD\uB2F9|\uC2DD\uC0AC|\uD55C\uC2DD|\uC911\uC2DD|\uC77C\uC2DD|\uC591\uC2DD|\uBD84\uC2DD|\uB9DB\uC9D1|restaurant|food|dining/i.test(getCategoryText(item))
}

function isCafeLikeItem(item = {}) {
  const groupCode = item.kakaoCategoryGroupCode || item.categoryGroupCode
  if (groupCode === 'CE7' || isRestItem(item)) return true

  return /\uCE74\uD398|\uCEE4\uD53C|\uCC3B\uC9D1|\uB514\uC800\uD2B8|\uD734\uC2DD|cafe|coffee|dessert|tea/i.test(getCategoryText(item))
}

function getCategoryText(item = {}) {
  return [
    item.rlteTatsNm,
    item.name,
    item.title,
    item.rlteCtgryLclsNm,
    item.rlteCtgryMclsNm,
    item.kakaoCategoryName,
    item.category,
    item.categoryName,
    item.timeLabel,
  ].filter(Boolean).join(' ')
}

import fallbackGyeongjuImage from '../assets/home/hero-gyeongju.webp'
import { getImageUrl } from './audioUrl'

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

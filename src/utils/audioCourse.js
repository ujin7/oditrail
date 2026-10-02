import { findAudioSpot, withAudioMeta } from '../api/audioSpots'
import { parseCongestionRate } from './congestion'
import { pickCoordinateFields } from './courseMap'

export function getUniqueSpots(items) {
  const spotMap = new Map()

  items.forEach(item => {
    if (!item?.tAtsNm) return

    const current = spotMap.get(item.tAtsNm)
    if (!current || shouldPreferUniqueSpot(item, current)) {
      spotMap.set(item.tAtsNm, withAudioMeta(item))
    }
  })

  return [...spotMap.values()].sort((a, b) => {
    if (a.hasAudio !== b.hasAudio) return a.hasAudio ? -1 : 1
    return a.tAtsNm.localeCompare(b.tAtsNm, 'ko')
  })
}

export function getAudioCenterSpots(items) {
  return getUniqueSpots(items)
    .filter(item => item.hasAudio)
    .sort((a, b) => getSortableRate(a.cnctrRate) - getSortableRate(b.cnctrRate))
}

export function createSelectedSpotPayload(spot, regionName) {
  return {
    name: spot.tAtsNm,
    api_title: spot.api_title,
    area: spot.regionName || regionName,
    areaCd: spot.areaCd,
    signguCd: spot.signguCd,
    hasAudio: !!spot.hasAudio,
    audioSpot: spot.hasAudio ? spot.audioSpot || findAudioSpot(spot.tAtsNm) : null,
    imageUrl: spot.imageUrl || spot.thumbnail_url || spot.firstimage || spot.experienceContent?.thumbnail_url || '',
    thumbnailUrl: spot.thumbnailUrl || spot.thumbnail_url || spot.firstimage || spot.experienceContent?.thumbnail_url || '',
    heroUrl: spot.heroUrl || spot.hero_url || spot.experienceContent?.hero_url || '',
    detailImageUrls: spot.detailImageUrls || spot.detail_image_urls || spot.experienceContent?.detail_image_urls || [],
    experienceContent: spot.experienceContent || null,
    ...pickCoordinateFields(spot),
  }
}

export function createAudioCenterSpotPayload(centerSpot, regionName, auxiliarySpot = null, selectedSpots = [], source = 'region') {
  return {
    name: centerSpot.tAtsNm,
    area: centerSpot.regionName || regionName,
    areaCd: centerSpot.areaCd,
    signguCd: centerSpot.signguCd,
    source,
    hasAudio: true,
    audioSpot: centerSpot.audioSpot || findAudioSpot(centerSpot.tAtsNm),
    ...pickCoordinateFields(centerSpot),
    auxiliarySpot: auxiliarySpot
      ? createSelectedSpotPayload(auxiliarySpot, auxiliarySpot.regionName || regionName)
      : null,
    selectedSpots: selectedSpots.map(spot => createSelectedSpotPayload(spot, spot.regionName || regionName)),
  }
}

export const createAnchorPayload = createAudioCenterSpotPayload

function shouldPreferUniqueSpot(nextItem, currentItem) {
  const nextRate = parseCongestionRate(nextItem.cnctrRate)
  const currentRate = parseCongestionRate(currentItem.cnctrRate)
  const nextHasRate = nextRate !== null
  const currentHasRate = currentRate !== null

  if (nextHasRate !== currentHasRate) return nextHasRate
  if (nextHasRate && currentHasRate) return nextRate < currentRate

  return false
}

function getSortableRate(rate) {
  return parseCongestionRate(rate) ?? 999
}

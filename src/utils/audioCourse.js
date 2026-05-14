import { findAudioSpot, withAudioMeta } from '../api/audioSpots'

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
    .sort((a, b) => (a.cnctrRate ?? 999) - (b.cnctrRate ?? 999))
}

export function createSelectedSpotPayload(spot, regionName) {
  return {
    name: spot.tAtsNm,
    area: spot.regionName || regionName,
    areaCd: spot.areaCd,
    signguCd: spot.signguCd,
    hasAudio: !!spot.hasAudio,
    ...getCoordinateFields(spot),
  }
}

export function createAudioCenterSpotPayload(centerSpot, regionName, auxiliarySpot = null, selectedSpots = []) {
  return {
    name: centerSpot.tAtsNm,
    area: centerSpot.regionName || regionName,
    areaCd: centerSpot.areaCd,
    signguCd: centerSpot.signguCd,
    hasAudio: true,
    audioSpot: centerSpot.audioSpot || findAudioSpot(centerSpot.tAtsNm),
    ...getCoordinateFields(centerSpot),
    auxiliarySpot: auxiliarySpot
      ? createSelectedSpotPayload(auxiliarySpot, auxiliarySpot.regionName || regionName)
      : null,
    selectedSpots: selectedSpots.map(spot => createSelectedSpotPayload(spot, spot.regionName || regionName)),
  }
}

export const getAudioAnchors = getAudioCenterSpots
export const createAnchorPayload = createAudioCenterSpotPayload

function shouldPreferUniqueSpot(nextItem, currentItem) {
  const nextRate = Number(nextItem.cnctrRate)
  const currentRate = Number(currentItem.cnctrRate)
  const nextHasRate = Number.isFinite(nextRate)
  const currentHasRate = Number.isFinite(currentRate)

  if (nextHasRate !== currentHasRate) return nextHasRate
  if (nextHasRate && currentHasRate) return nextRate < currentRate

  return false
}

function getCoordinateFields(spot = {}) {
  return {
    mapX: spot.mapX,
    mapY: spot.mapY,
    lat: spot.lat,
    lng: spot.lng,
    latitude: spot.latitude,
    longitude: spot.longitude,
    wgs84Lat: spot.wgs84Lat,
    wgs84Lon: spot.wgs84Lon,
  }
}

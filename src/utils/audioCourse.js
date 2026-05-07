import { findAudioSpot, withAudioMeta } from '../api/audioSpots'

export function getUniqueSpots(items) {
  return [...new Map(items.map(item => [item.tAtsNm, withAudioMeta(item)])).values()]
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
  }
}

export function createAudioCenterSpotPayload(centerSpot, regionName, auxiliarySpot = null) {
  return {
    name: centerSpot.tAtsNm,
    area: centerSpot.regionName || regionName,
    areaCd: centerSpot.areaCd,
    signguCd: centerSpot.signguCd,
    hasAudio: true,
    audioSpot: centerSpot.audioSpot || findAudioSpot(centerSpot.tAtsNm),
    auxiliarySpot: auxiliarySpot
      ? createSelectedSpotPayload(auxiliarySpot, auxiliarySpot.regionName || regionName)
      : null,
  }
}

export const getAudioAnchors = getAudioCenterSpots
export const createAnchorPayload = createAudioCenterSpotPayload

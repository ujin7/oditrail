import { findAudioSpot, withAudioMeta } from '../api/audioSpots'

export function getUniqueSpots(items) {
  return [...new Map(items.map(item => [item.tAtsNm, withAudioMeta(item)])).values()]
}

export function getAudioAnchors(items) {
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

export function createAnchorPayload(anchor, regionName, auxiliarySpot = null) {
  return {
    name: anchor.tAtsNm,
    area: anchor.regionName || regionName,
    areaCd: anchor.areaCd,
    signguCd: anchor.signguCd,
    hasAudio: true,
    audioSpot: anchor.audioSpot || findAudioSpot(anchor.tAtsNm),
    auxiliarySpot: auxiliarySpot
      ? createSelectedSpotPayload(auxiliarySpot, auxiliarySpot.regionName || regionName)
      : null,
  }
}

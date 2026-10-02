export const GYEONGJU_REGION = { name: '경주', areaCd: '47', signguCd: '47130' }

export const REGIONS = [
  GYEONGJU_REGION,
]

export const FEATURED_REGIONS = [
  GYEONGJU_REGION,
]

export function normalizeRegion(region) {
  if (!region) return region

  const name = String(region.name || '')
  const isGyeongju =
    region.areaCd === GYEONGJU_REGION.areaCd ||
    region.signguCd === GYEONGJU_REGION.signguCd ||
    name === GYEONGJU_REGION.name ||
    name.includes('경주') ||
    name.includes('Gyeongju')

  return isGyeongju ? { ...region, ...GYEONGJU_REGION } : region
}

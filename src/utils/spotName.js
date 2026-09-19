const REGION_PREFIXES = ['경주시', '경주']

export function getDisplaySpotName(name = '', regionName = '') {
  const cleanedName = cleanSpotName(name)
  const prefixes = [
    getRegionPrefix(regionName),
    ...REGION_PREFIXES,
  ].filter(Boolean)

  const displayName = prefixes.reduce((nextName, prefix) => (
    stripPrefix(nextName, prefix)
  ), cleanedName)

  return displayName || cleanedName
}

export function getDisplayCourseItemName(item = {}, regionName = '') {
  return getDisplaySpotName(
    item.rlteTatsNm || item.title || item.name || '',
    item.regionName || item.areaNm || item.signguNm || regionName
  )
}

function cleanSpotName(name) {
  return String(name)
    .replace(/\s*\[(?:유네스코|UNESCO|세계유산)[^\]]*\]\s*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function getRegionPrefix(regionName = '') {
  return String(regionName)
    .replace(/[시군구]$/, '')
    .trim()
}

function stripPrefix(name, prefix) {
  if (!prefix) return name

  return String(name)
    .replace(new RegExp(`^${escapeRegExp(prefix)}\\s+`), '')
    .replace(new RegExp(`^${escapeRegExp(prefix)}`), '')
    .trim()
}

function escapeRegExp(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

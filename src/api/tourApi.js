// 관광 API 호출
const SERVICE_KEY = import.meta.env.VITE_TOUR_API_KEY
const BASE = '/api'
const isDev = import.meta.env.DEV
const AUDIO_STORIES_CACHE_PREFIX = 'audioStories:v1:'
const AUDIO_RATE_LIMIT = 'RATE_LIMIT'

function createParams(params) {
  return new URLSearchParams({
    serviceKey: SERVICE_KEY,
    MobileOS: 'WEB',
    MobileApp: 'OdiTrail',
    _type: 'json',
    ...params,
  })
}

async function fetchJson(url) {
  const res = await fetch(url)
  if (!res.ok) {
    const error = new Error(`API 요청 실패: HTTP ${res.status}`)
    error.status = res.status
    throw error
  }

  const text = await res.text()
  debugLog('API 응답 원문:', text.slice(0, 500))
  debugLog('audioUrl 포함 여부:', text.includes('audioUrl'))
  debugLog('mp3 포함 여부:', text.includes('.mp3'))

  try {
    const data = JSON.parse(text)
    debugLog('API 응답:', data)
    return data.response.body
  } catch {
    throw new Error(`응답 파싱 실패: ${text.slice(0, 100)}`)
  }
}

function readItems(body) {
  const item = body?.items?.item
  if (!item) return []
  return Array.isArray(item) ? item : [item]
}

function debugLog(...args) {
  if (isDev) console.log(...args)
}

// 혼잡도 API: 특정 관광지의 혼잡도 데이터를 가져옴
export async function getCongestion({ areaCd, signguCd, tAtsNm }) {
  const params = createParams({
    numOfRows: 30,
    pageNo: 1,
    areaCd,
    signguCd,
    ...(tAtsNm && { tAtsNm }),
  })
  const body = await fetchJson(`${BASE}/TatsCnctrRateService/tatsCnctrRatedList?${params}`)
  return readItems(body)
}

// 관광지 API: 특정 지역의 관광지 목록과 혼잡도 데이터를 가져옴
export async function getSpotList({ areaCd, signguCd }) {
  const params = createParams({
    numOfRows: 1000,
    pageNo: 1,
    areaCd,
    signguCd,
  })
  const body = await fetchJson(`${BASE}/TatsCnctrRateService/tatsCnctrRatedList?${params}`)
  return readItems(body)
}

// 연관 관광지 API: 특정 지역의 연관 관광지 목록을 가져옴
export async function getRelatedSpots({ areaCd, signguCd }) {
  const now = new Date()
  now.setMonth(now.getMonth() - 1)
  const baseYm = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`
  const params = createParams({
    numOfRows: 20,
    pageNo: 1,
    areaCd,
    signguCd,
    baseYm,
  })
  const body = await fetchJson(`${BASE}/TarRlteTarService1/areaBasedList1?${params}`)
  return readItems(body)
}

// Odii 오디오 API: 특정 관광지에 대한 오디오 해설 정보를 가져옴
export async function getAudioStories({ keyword, tid, tlid, langCode = 'ko' }) {
  const cacheKey = makeAudioStoriesCacheKey({ keyword, tid, tlid, langCode })
  const cached = readAudioStoriesCache(cacheKey)
  if (cached) {
    if (cached === AUDIO_RATE_LIMIT) {
      const error = new Error('API 요청 실패: HTTP 429')
      error.status = 429
      throw error
    }
    return cached
  }

  try {
    const stories = await loadAudioStories({ keyword, tid, tlid, langCode })
    writeAudioStoriesCache(cacheKey, stories)
    return stories
  } catch (error) {
    if (error.status === 429) {
      writeAudioStoriesCache(cacheKey, AUDIO_RATE_LIMIT)
    }
    throw error
  }
}

async function loadAudioStories({ keyword, tid, tlid, langCode }) {
  if (tid && tlid) {  //
    const items = await getStoryBasedList({ tid, tlid, langCode })
    return preferPlayable(items)
  }

  const keywordCandidates = createKeywordCandidates(keyword).slice(0, 2)
  let fallbackItems = []

  for (const candidate of keywordCandidates) {
    debugLog('keyword:', candidate)
    const items = await getStorySearchList({ keyword: candidate, langCode })
    debugLog('storySearchList:', items)
    debugLog('audioUrls:', items.map(getAudioUrl))

    const playable = getPlayableItems(items)
    if (playable.length) return playable
    if (!fallbackItems.length && items.length) fallbackItems = items
  }

  for (const candidate of keywordCandidates) {
    const themes = await getThemeSearchList({ keyword: candidate, langCode })
    debugLog('themeSearchList:', themes)

    for (const theme of themes) {
      if (!theme.tid || !theme.tlid) continue

      const items = await getStoryBasedList({ tid: theme.tid, tlid: theme.tlid, langCode })
      const playable = getPlayableItems(items)
      if (playable.length) return playable
      if (!fallbackItems.length && items.length) fallbackItems = items
    }
  }

  return preferPlayable(fallbackItems)
}

function makeAudioStoriesCacheKey({ keyword, tid, tlid, langCode }) {
  const target = tid && tlid ? `ids:${tid}:${tlid}` : `keyword:${normalizeCachePart(keyword)}`
  return `${AUDIO_STORIES_CACHE_PREFIX}${langCode}:${target}`
}

function readAudioStoriesCache(cacheKey) {
  if (typeof sessionStorage === 'undefined') return null

  try {
    const cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null')
    return cached?.value || null
  } catch {
    return null
  }
}

function writeAudioStoriesCache(cacheKey, value) {
  if (typeof sessionStorage === 'undefined') return

  try {
    sessionStorage.setItem(cacheKey, JSON.stringify({ value }))
  } catch {
    // 캐시 저장 실패는 API 동작에 영향을 주지 않습니다.
  }
}

function normalizeCachePart(value = '') {
  return String(value).replace(/\s+/g, ' ').trim()
}

async function getStorySearchList({ keyword, langCode }) {
  const params = createParams({
    MobileOS: 'ETC',
    MobileApp: 'OdiTrail',
    langCode,
    keyword,
  })
  const body = await fetchJson(`${BASE}/Odii/storySearchList?${params}`)
  return readItems(body)
}

async function getThemeSearchList({ keyword, langCode }) {
  const params = createParams({
    MobileOS: 'ETC',
    MobileApp: 'OdiTrail',
    langCode,
    keyword,
  })
  const body = await fetchJson(`${BASE}/Odii/themeSearchList?${params}`)
  return readItems(body)
}

async function getStoryBasedList({ tid, tlid, langCode }) {
  const params = createParams({
    MobileOS: 'ETC',
    MobileApp: 'OdiTrail',
    langCode,
    tid,
    tlid,
  })
  const body = await fetchJson(`${BASE}/Odii/storyBasedList?${params}`)
  const items = readItems(body)

  debugLog('storyBasedList items:', items)
  debugLog('첫 번째 story keys:', Object.keys(items[0] || {}))
  debugLog('audioUrls:', items.map(getAudioUrl))

  return items
}

function getAudioUrl(item) {
  if (!item) return ''
  const audioUrlKey = Object.keys(item).find(key => key.toLowerCase() === 'audiourl')
  return audioUrlKey && typeof item[audioUrlKey] === 'string' ? item[audioUrlKey].trim() : ''
}

function getPlayableItems(items) {
  return items.filter(item => getAudioUrl(item))
}

function preferPlayable(items) {
  const playable = getPlayableItems(items)
  return playable.length ? playable : items
}

function createKeywordCandidates(keyword) {
  const cleaned = keyword?.trim()
  if (!cleaned) return []

  const candidates = [cleaned]
  const withoutRegion = cleaned.replace(/^(경주|안동|구미|청송|영주|포항|문경|고령|봉화|울진)\s+/, '').trim()
  if (withoutRegion && withoutRegion !== cleaned) candidates.push(withoutRegion)

  const firstPlace = withoutRegion.split(/\s*[와과·,]\s*/)[0]?.trim()
  if (firstPlace && !candidates.includes(firstPlace)) candidates.push(firstPlace)

  return [...new Set(candidates)]
}

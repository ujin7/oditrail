import { readFile } from 'node:fs/promises'

const BASE = 'https://apis.data.go.kr/B551011'
const NUM_OF_ROWS = Number(process.env.AUDIO_SPOTS_ROWS || 100)
const DELAY_MS = Number(process.env.AUDIO_SPOTS_DELAY_MS || 700)
const VERIFY_STORIES = process.env.AUDIO_SPOTS_VERIFY_STORIES !== 'false'
const TARGET_REGIONS = ['경주시', '구미시', '안동시', '청송군']

const SERVICE_KEY = process.env.VITE_TOUR_API_KEY || await readEnvValue('VITE_TOUR_API_KEY')

if (!SERVICE_KEY) {
  console.error('VITE_TOUR_API_KEY가 필요합니다. .env 또는 환경변수에 설정해주세요.')
  process.exit(1)
}

const allThemes = await collectThemeBasedList()
const themeCandidates = allThemes
  .filter(isTargetRegion)
  .map(item => ({
    tid: String(item.tid),
    tlid: String(item.tlid),
    title: item.title,
    area: getAreaName(item),
  }))
  .filter(item => item.tid && item.tlid && item.title && item.area)

const result = VERIFY_STORIES ? await filterPlayableThemes(themeCandidates) : themeCandidates
const uniqueResult = uniqueAudioSpots(result).sort((a, b) => {
  const areaCompare = a.area.localeCompare(b.area, 'ko')
  return areaCompare || a.title.localeCompare(b.title, 'ko')
})

console.log('AUDIO_SPOTS 자동 생성:', uniqueResult)
console.log('\nexport const AUDIO_SPOTS = ')
console.log(`${JSON.stringify(uniqueResult, null, 2)}\n`)

async function collectThemeBasedList() {
  const firstBody = await getThemeBasedList(1)
  const totalCount = Number(firstBody?.totalCount || 0)
  const firstItems = readItems(firstBody)
  const totalPages = Math.max(1, Math.ceil(totalCount / NUM_OF_ROWS))
  const items = [...firstItems]

  console.log(`오디 관광지 기본 정보 ${totalCount}개, ${totalPages}페이지 조회`)

  for (let pageNo = 2; pageNo <= totalPages; pageNo += 1) {
    await delay(DELAY_MS)
    const body = await getThemeBasedList(pageNo)
    items.push(...readItems(body))
    console.log(`${pageNo}/${totalPages} 페이지 완료`)
  }

  return items
}

async function getThemeBasedList(pageNo) {
  return fetchTourApi('/Odii/themeBasedList', {
    numOfRows: String(NUM_OF_ROWS),
    pageNo: String(pageNo),
    langCode: 'ko',
  })
}

async function filterPlayableThemes(items) {
  const playableItems = []

  console.log(`공식 오디오 URL 검증 시작: ${items.length}개`)

  for (const [index, item] of items.entries()) {
    await delay(DELAY_MS)

    try {
      const body = await getStoryBasedList(item)
      const stories = readItems(body)
      const playableStory = stories.find(story => getAudioUrl(story))

      if (playableStory) {
        playableItems.push(item)
        console.log(`${index + 1}/${items.length} 오디오 있음: ${item.title}`)
      } else {
        console.log(`${index + 1}/${items.length} 오디오 없음: ${item.title}`)
      }
    } catch (error) {
      console.warn(`${index + 1}/${items.length} 검증 실패: ${item.title}`, error.message)
    }
  }

  return playableItems
}

async function getStoryBasedList({ tid, tlid }) {
  return fetchTourApi('/Odii/storyBasedList', {
    numOfRows: '100',
    pageNo: '1',
    langCode: 'ko',
    tid,
    tlid,
  })
}

async function fetchTourApi(path, params) {
  const url = new URL(`${BASE}${path}`)
  const searchParams = new URLSearchParams({
    serviceKey: SERVICE_KEY,
    MobileOS: 'ETC',
    MobileApp: 'OdiTrail',
    _type: 'json',
    ...params,
  })
  url.search = searchParams.toString()

  const response = await fetch(url)
  const text = await response.text()

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${text.slice(0, 120)}`)
  }

  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(`JSON 파싱 실패: ${text.slice(0, 120)}`)
  }

  const header = data?.response?.header
  if (header?.resultCode && header.resultCode !== '0000') {
    throw new Error(`${header.resultCode}: ${header.resultMsg}`)
  }

  return data?.response?.body
}

function readItems(body) {
  const item = body?.items?.item
  if (!item) return []
  return Array.isArray(item) ? item : [item]
}

function getAudioUrl(item) {
  if (!item) return ''
  const audioUrlKey = Object.keys(item).find(key => key.toLowerCase() === 'audiourl')
  const value = audioUrlKey ? item[audioUrlKey] : ''
  return typeof value === 'string' ? value.trim() : ''
}

function isTargetRegion(item) {
  const areaName = getAreaName(item)
  return TARGET_REGIONS.some(region => areaName.includes(region) || region.includes(areaName))
}

function getAreaName(item) {
  const address = `${item.addr1 || ''} ${item.addr2 || ''} ${item.title || ''}`
  return TARGET_REGIONS.find(region => address.includes(region)) || ''
}

function uniqueAudioSpots(items) {
  return [...new Map(items.map(item => [`${item.tid}:${item.tlid}`, item])).values()]
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function readEnvValue(key) {
  try {
    const env = await readFile('.env', 'utf8')
    const line = env.split(/\r?\n/).find(row => row.startsWith(`${key}=`))
    return line?.slice(key.length + 1).trim().replace(/^["']|["']$/g, '') || ''
  } catch {
    return ''
  }
}

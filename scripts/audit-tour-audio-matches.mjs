import { readFile } from 'node:fs/promises'
import { AUDIO_SPOTS, findAudioSpot, findPlayableAudioSpot } from '../src/api/audioSpots.js'

const BASE = 'https://apis.data.go.kr/B551011'
const REGIONS = [
  { name: '경주시', areaCd: '47', signguCd: '47130' },
  { name: '안동시', areaCd: '47', signguCd: '47170' },
  { name: '구미시', areaCd: '47', signguCd: '47190' },
]

const serviceKey = process.env.VITE_TOUR_API_KEY || await readEnvValue('VITE_TOUR_API_KEY')

if (!serviceKey) {
  console.error('VITE_TOUR_API_KEY가 필요합니다. .env 또는 환경변수에 설정해주세요.')
  process.exit(1)
}

const allRows = []

for (const region of REGIONS) {
  const spots = await getSpotList(region)

  for (const spot of spots) {
    const tourName = spot.tAtsNm || spot.name || ''
    if (!tourName) continue

    const audioSpot = findAudioSpot(tourName)
    if (!audioSpot) continue

    const playableSpot = findPlayableAudioSpot(tourName)
    const needsMemo = normalizeName(tourName) !== normalizeName(audioSpot.title)

    if (!needsMemo) continue

    allRows.push({
      region: region.name,
      tourName,
      odiiTitle: audioSpot.title,
      tid: audioSpot.tid,
      tlid: audioSpot.tlid,
      hasPlayableAudio: Boolean(playableSpot),
    })
  }
}

const uniqueRows = [...new Map(
  allRows.map(row => [`${row.tourName}:${row.tid}:${row.tlid}`, row])
).values()]

console.log(`Tour API ↔ Odii 이름 차이 후보: ${uniqueRows.length}개\n`)
console.log('| 지역 | Tour API 장소명 | Odii 오디오명 | tid | tlid | 재생 가능 |')
console.log('|---|---|---|---:|---:|---|')
uniqueRows.forEach(row => {
  console.log(`| ${row.region} | ${escapeCell(row.tourName)} | ${escapeCell(row.odiiTitle)} | ${row.tid} | ${row.tlid} | ${row.hasPlayableAudio ? 'Y' : 'N'} |`)
})

console.log('\n현재 AUDIO_SPOTS 후보 수:', AUDIO_SPOTS.length)

async function getSpotList({ areaCd, signguCd }) {
  const body = await fetchTourApi('/TatsCnctrRateService/tatsCnctrRatedList', {
    numOfRows: '1000',
    pageNo: '1',
    areaCd,
    signguCd,
  })
  return readItems(body)
}

async function fetchTourApi(path, params) {
  const url = new URL(`${BASE}${path}`)
  const searchParams = new URLSearchParams({
    serviceKey,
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

function normalizeName(value = '') {
  return String(value)
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/경주시|경주|안동시|안동|구미시|구미/g, '')
    .replace(/\s/g, '')
    .trim()
    .toLowerCase()
}

function escapeCell(value = '') {
  return String(value).replace(/\|/g, '\\|')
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

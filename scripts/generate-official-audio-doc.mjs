import { readFile, writeFile } from 'node:fs/promises'
import { AUDIO_SPOTS } from '../src/api/audioSpots.js'

const BASE = 'https://apis.data.go.kr/B551011'
const OUTPUT_PATH = 'docs/official-audio-spots.md'
const DELAY_MS = Number(process.env.AUDIO_DOC_DELAY_MS || 250)
const SERVICE_KEY = process.env.VITE_TOUR_API_KEY || await readEnvValue('VITE_TOUR_API_KEY')
const PLAYABLE_HEADER = '| 장소명 | tid | tlid | audioUrl 수 | 전체 audioUrl |\n|---|---:|---:|---:|---|'
const EXCLUDED_HEADER = '| 장소명 | tid | tlid |\n|---|---:|---:|'
const FAILED_HEADER = '| 장소명 | tid | tlid | 오류 |\n|---|---:|---:|---|'

if (!SERVICE_KEY) {
  console.error('VITE_TOUR_API_KEY가 필요합니다. .env 또는 환경변수에 설정해주세요.')
  process.exit(1)
}

const results = []

for (const [index, spot] of AUDIO_SPOTS.entries()) {
  await delay(DELAY_MS)

  try {
    const stories = await getStoryBasedList(spot)
    const audioUrls = unique(stories.map(getAudioUrl).filter(Boolean).map(normalizeAudioUrl))
    results.push({ ...spot, audioUrls, failed: false })
    console.log(`${index + 1}/${AUDIO_SPOTS.length} ${spot.title}: ${audioUrls.length}개`)
  } catch (error) {
    results.push({ ...spot, audioUrls: [], failed: true, error: error.message })
    console.warn(`${index + 1}/${AUDIO_SPOTS.length} ${spot.title}: 검증 실패`, error.message)
  }
}

await writeFile(OUTPUT_PATH, renderMarkdown(results), 'utf8')
console.log(`${OUTPUT_PATH} 갱신 완료`)

async function getStoryBasedList({ tid, tlid }) {
  const body = await fetchTourApi('/Odii/storyBasedList', {
    numOfRows: '100',
    pageNo: '1',
    langCode: 'ko',
    tid,
    tlid,
  })
  return readItems(body)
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

function renderMarkdown(results) {
  const playable = results.filter(item => item.audioUrls.length > 0)
  const excluded = results.filter(item => item.audioUrls.length === 0 && !item.failed)
  const failed = results.filter(item => item.failed)
  const playableByArea = groupByArea(playable)
  const excludedByArea = groupByArea(excluded)
  const failedByArea = groupByArea(failed)
  const areas = unique(results.map(item => item.area)).sort((a, b) => a.localeCompare(b, 'ko'))
  const checkedAt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())

  return `${[
    '# OdiTrail 공식 오디오 mp3 확인 목록',
    '',
    '이 문서는 `src/api/audioSpots.js`의 `tid`, `tlid` 후보를 실제 공공 API `storyBasedList`로 검증한 결과다.',
    '',
    '기준:',
    '',
    '```txt',
    'storyBasedList 응답에 audioUrl 값이 있음 = 실제 공식 오디오 mp3 있음',
    'storyBasedList 응답에 audioUrl 값이 없음 = 해설 텍스트는 있을 수 있으나 공식 오디오 재생 불가',
    '```',
    '',
    '검증일:',
    '',
    '```txt',
    checkedAt,
    '```',
    '',
    '## 요약',
    '',
    '| 구분 | 개수 |',
    '|---|---:|',
    `| 전체 tid/tlid 후보 | ${results.length} |`,
    `| 실제 mp3 audioUrl 확인 | ${playable.length} |`,
    `| audioUrl 없음 | ${excluded.length} |`,
    `| 검증 실패 | ${failed.length} |`,
    '',
    '## 지역별 mp3 확인 개수',
    '',
    '| 지역 | mp3 확인 장소 수 |',
    '|---|---:|',
    ...areas.map(area => `| ${area} | ${playableByArea.get(area)?.length || 0} |`),
    `| 합계 | ${playable.length} |`,
    '',
    '---',
    '',
    '## 실제 mp3가 있는 공식 오디오 목록',
    '',
    ...renderAreaTables(playableByArea, renderPlayableRow),
    '---',
    '',
    '## audioUrl이 없어 제외한 후보',
    '',
    '아래 장소는 `tid/tlid`는 있으나, 검증 시점의 `storyBasedList` 응답에서 재생 가능한 `audioUrl`이 확인되지 않아 공식 오디오 목록에서 제외했다.',
    '',
    ...renderAreaTables(excludedByArea, renderExcludedRow),
    ...renderFailedSection(failedByArea),
  ].join('\n')}\n`
}

function renderAreaTables(groupedItems, rowRenderer) {
  return [...groupedItems.entries()].flatMap(([area, items]) => [
    `### ${area}`,
    '',
    rowRenderer === renderPlayableRow
      ? PLAYABLE_HEADER
      : rowRenderer === renderExcludedRow
        ? EXCLUDED_HEADER
        : FAILED_HEADER,
    ...items.map(rowRenderer),
    '',
  ])
}

function renderPlayableRow(item) {
  return `| ${escapeCell(item.title)} | ${item.tid} | ${item.tlid} | ${item.audioUrls.length} | ${item.audioUrls.map(url => `<${url}>`).join('<br>')} |`
}

function renderExcludedRow(item) {
  return `| ${escapeCell(item.title)} | ${item.tid} | ${item.tlid} |`
}

function renderFailedSection(failedByArea) {
  if (failedByArea.size === 0) return []

  return [
    '---',
    '',
    '## 검증 실패 후보',
    '',
    ...renderAreaTables(failedByArea, renderFailedRow),
  ]
}

function renderFailedRow(item) {
  return `| ${escapeCell(item.title)} | ${item.tid} | ${item.tlid} | ${escapeCell(item.error || '')} |`
}

function groupByArea(items) {
  const grouped = new Map()

  items.forEach(item => {
    if (!grouped.has(item.area)) grouped.set(item.area, [])
    grouped.get(item.area).push(item)
  })

  return new Map([...grouped.entries()].sort(([a], [b]) => a.localeCompare(b, 'ko')))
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

function normalizeAudioUrl(value) {
  if (value.startsWith('//')) return `https:${value}`
  return value.replace(/^http:\/\//, 'https://')
}

function escapeCell(value = '') {
  return String(value).replace(/\|/g, '\\|')
}

function unique(items) {
  return [...new Set(items)]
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

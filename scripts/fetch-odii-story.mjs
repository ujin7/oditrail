import { readFile } from 'node:fs/promises'

const BASE_URL = 'https://apis.data.go.kr/B551011/Odii/storyBasedList'
const DEFAULT_TARGET = {
  title: '경주 교촌한옥마을 - 월정교 - 남산자락도로',
  tid: '3711', 
  tlid: '6160',
}

const serviceKey = process.env.VITE_TOUR_API_KEY || await readEnvValue('VITE_TOUR_API_KEY')

if (!serviceKey) {
  console.error('VITE_TOUR_API_KEY가 필요합니다. .env 또는 환경변수에 설정해주세요.')
  process.exit(1)
}

const target = {
  title: process.argv[2] || DEFAULT_TARGET.title,
  tid: process.argv[3] || DEFAULT_TARGET.tid,
  tlid: process.argv[4] || DEFAULT_TARGET.tlid,
}

const body = await fetchOdiiStories(target)
const stories = readItems(body)

console.log(`\n${target.title} Odii storyBasedList`)
console.log(`tid=${target.tid}, tlid=${target.tlid}`)
console.log(`totalCount=${body?.totalCount ?? stories.length}, count=${stories.length}\n`)

stories.forEach((story, index) => {
  console.log(`${index + 1}. ${story.title || '(제목 없음)'}`)
  console.log(`   audioTitle: ${story.audioTitle || '(없음)'}`)
  console.log(`   playTime: ${story.playTime || '(없음)'}`)
  console.log(`   coordinates: ${story.mapY || '-'}, ${story.mapX || '-'}`)
  console.log(`   audioUrl: ${story.audioUrl || '(없음)'}`)
  console.log(`   script: ${previewText(story.script, 260)}`)
  console.log('')
})

async function fetchOdiiStories({ tid, tlid }) {
  const params = new URLSearchParams({
    serviceKey,
    MobileOS: 'ETC',
    MobileApp: 'OdiTrail',
    _type: 'json',
    langCode: 'ko',
    tid,
    tlid,
    numOfRows: '100',
    pageNo: '1',
  })

  const response = await fetch(`${BASE_URL}?${params}`)
  const text = await response.text()

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${text.slice(0, 200)}`)
  }

  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(`JSON 파싱 실패: ${text.slice(0, 200)}`)
  }

  const header = data?.response?.header
  if (header?.resultCode && header.resultCode !== '0000') {
    throw new Error(`${header.resultCode}: ${header.resultMsg}`)
  }

  return data?.response?.body || {}
}

function readItems(body) {
  const item = body?.items?.item
  if (!item) return []
  return Array.isArray(item) ? item : [item]
}

function previewText(value = '', maxLength = 200) {
  const text = String(value || '').replace(/\s+/g, ' ').trim()
  if (!text) return '(없음)'
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text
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

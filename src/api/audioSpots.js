// 오디오 해설이 있는 관광지 목록과 검색 함수
import { getAudioUrl } from '../utils/audioUrl.js'

export const AUDIO_SPOTS = [
  // 경주시
  { tid: '6', tlid: '20', title: '감은사지', area: '경주시' },
  { tid: '1317', tlid: '2368', title: '감포항', area: '경주시' },
  { tid: '3689', tlid: '6069', title: '경주 감포 해국길', area: '경주시' },
  { tid: '2971', tlid: '4627', title: '경주 계림', area: '경주시' },
  { tid: '3711', tlid: '6160', title: '경주 교촌한옥마을 - 월정교 - 남산자락도로', area: '경주시' },
  { tid: '3687', tlid: '6067', title: '경주 국민힐링파크', area: '경주시' },
  { tid: '2970', tlid: '4626', title: '경주 나정', area: '경주시' },
  { tid: '2960', tlid: '4616', title: '경주 대릉원', area: '경주시' },
  { tid: '3684', tlid: '6064', title: '경주 대릉원', area: '경주시' },
  { tid: '421', tlid: '1215', title: '경주 도다리', area: '경주시' },
  { tid: '3690', tlid: '6070', title: '경주 도리마을', area: '경주시' },
  { tid: '425', tlid: '1219', title: '경주 막걸리', area: '경주시' },
  { tid: '2', tlid: '5', title: '경주 불국사', area: '경주시' },
  { tid: '3691', tlid: '6071', title: '경주 삼릉숲', area: '경주시' },
  { tid: '2983', tlid: '4639', title: '경주 석굴암 석굴', area: '경주시' },
  { tid: '3226', tlid: '4947', title: '경주 양남 주상절리 전망대', area: '경주시' },
  { tid: '2973', tlid: '4629', title: '경주 오릉', area: '경주시' },
  { tid: '2962', tlid: '4618', title: '경주 옥산서원', area: '경주시' },
  { tid: '3688', tlid: '6068', title: '경주 옥산서원', area: '경주시' },
  { tid: '2972', tlid: '4628', title: '경주 월성', area: '경주시' },
  { tid: '2967', tlid: '4623', title: '경주 첨성대', area: '경주시' },
  { tid: '2969', tlid: '4625', title: '경주 포석정지', area: '경주시' },
  { tid: '2974', tlid: '4630', title: '경주 황룡사지', area: '경주시' },
  { tid: '3736', tlid: '6319', title: '경주, 동궁과 월지 (나레이션 - 김윤주, 박세진)', area: '경주시' },
  { tid: '385', tlid: '1179', title: '경주남산', area: '경주시' },
  { tid: '4', tlid: '13', title: '괘릉', area: '경주시' },
  { tid: '1308', tlid: '2345', title: '교촌마을', area: '경주시' },
  { tid: '48', tlid: '153', title: '국립경주박물관', area: '경주시' },
  { tid: '16', tlid: '52', title: '김유신묘', area: '경주시' },
  { tid: '2961', tlid: '4617', title: '동궁과 월지', area: '경주시' },
  { tid: '14', tlid: '46', title: '무열왕릉', area: '경주시' },
  { tid: '7', tlid: '23', title: '문무대왕릉', area: '경주시' },
  { tid: '1314', tlid: '2362', title: '보문관광단지', area: '경주시' },
  { tid: '1319', tlid: '2376', title: '보문정', area: '경주시' },
  { tid: '9', tlid: '30', title: '분황사', area: '경주시' },
  { tid: '15', tlid: '49', title: '선덕여왕릉', area: '경주시' },
  { tid: '387', tlid: '1181', title: '세심마을', area: '경주시' },
  { tid: '3415', tlid: '5189', title: '신라 역사 여행', area: '경주시' },
  { tid: '18', tlid: '58', title: '알영정', area: '경주시' },
  { tid: '46', tlid: '147', title: '양동마을', area: '경주시' },
  { tid: '3334', tlid: '5052', title: '월정교', area: '경주시' },
  { tid: '2834', tlid: '4091', title: '전설따라 설화따라-경주시', area: '경주시' },
  { tid: '1311', tlid: '2353', title: '주상절리 파도소리길', area: '경주시' },
  { tid: '386', tlid: '1180', title: '천년고도 도심 답사길', area: '경주시' },
  { tid: '1318', tlid: '2372', title: '토함산', area: '경주시' },
  { tid: '1312', tlid: '2357', title: '황리단길', area: '경주시' },
  { tid: '3286', tlid: '5005', title: 'MCY 파크', area: '경주시' },

]

const AUDIO_SPOTS_WITHOUT_URL = new Set([
  '1317:2368',
  '421:1215',
  '425:1219',
  '385:1179',
  '1308:2345',
  '48:153',
  '1314:2362',
  '1319:2376',
  '387:1181',
  '18:58',
  '46:147',
  '1311:2353',
  '386:1180',
  '1318:2372',
  '1312:2357',
])

export function findAudioSpot(input) {
  const targets = getSpotNames(input).map(normalize).filter(Boolean)
  if (targets.length === 0) return null

  const exactMatch = AUDIO_SPOTS.find(audioSpot => {
    const sourceNames = getSpotNames(audioSpot).map(normalize).filter(Boolean)
    return sourceNames.some(sourceName => targets.some(targetName => sourceName === targetName))
  })

  if (exactMatch) return exactMatch

  return AUDIO_SPOTS.find(audioSpot => {
    if (isCompositeAudioSpot(audioSpot)) return false

    const sourceNames = getSpotNames(audioSpot).map(normalize).filter(Boolean)

    return sourceNames.some(sourceName =>
      targets.some(targetName =>
        isSafePartialMatch(sourceName, targetName)
      )
    )
  }) || null
}

export function findPlayableAudioSpot(input) {
  const audioSpot = findAudioSpot(input)
  return hasPlayableAudioUrl(audioSpot) ? audioSpot : null
}

export function hasPlayableAudioUrl(audioSpot) {
  if (!audioSpot) return false
  if (getAudioUrl(audioSpot)) return true

  const audioSpotId = getAudioSpotId(audioSpot)
  return Boolean(audioSpotId && !AUDIO_SPOTS_WITHOUT_URL.has(audioSpotId))
}

export function withAudioMeta(spot) {
  const audioSpot = findAudioSpot(spot)
  const hasAudio = Boolean(getAudioUrl(spot)) || hasPlayableAudioUrl(audioSpot)

  return {
    ...spot,
    hasAudio,
    audioSpot: hasAudio ? audioSpot : null,
  }
}

function getAudioSpotId(audioSpot) {
  if (!audioSpot?.tid || !audioSpot?.tlid) return ''
  return `${audioSpot.tid}:${audioSpot.tlid}`
}

function getSpotNames(spot) {
  if (!spot) return []
  if (typeof spot === 'string') return [spot]

  return [
    spot.title,
    spot.name,
    spot.api_title,
    spot.rlteTatsNm,
    spot.tAtsNm,
    spot.touristName,
    spot.spotName,
    spot.experienceContent?.api_title,
    spot.experienceContent?.title,
  ].filter(Boolean)
}

function normalize(value = '') {
  return String(value)
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/경주시|경주/g, '')
    .replace(/\s/g, '')
    .trim()
    .toLowerCase()
}

function isCompositeAudioSpot(audioSpot) {
  const title = audioSpot?.title || ''
  return /[-–—]/.test(title) || /여행|열린관광지/.test(title)
}

function isSafePartialMatch(sourceName, targetName) {
  if (!sourceName || !targetName) return false
  if (sourceName.length < 4 || targetName.length < 4) return false

  return sourceName.includes(targetName) || targetName.includes(sourceName)
}

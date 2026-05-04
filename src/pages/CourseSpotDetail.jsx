import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AUDIO_SPOTS, findAudioSpot } from '../api/audioSpots'
import { getAudioStories } from '../api/tourApi'
import {
  findExperienceContentFromDB,
  speakText,
  stopSpeaking,
} from '../utils/experience'
import { readSession } from '../utils/session'

const CATEGORY_LABELS = {
  관광지: '관광',
  식사: '식사',
  휴식: '휴식',
  음식: '음식',
  숙박: '숙박',
  auxiliary: '선택 관광지',
}

const AUDIO_URL_KEYS = [
  'audioUrl',
  'audioURL',
  'audio_url',
  'audio',
  'audioFile',
  'audiofile',
  'audioFileUrl',
  'audioFileURL',
  'audioFilePath',
  'audioGuideUrl',
  'guideAudioUrl',
  'playUrl',
  'playURL',
  'mp3Url',
  'mp3URL',
  'fileUrl',
  'fileURL',
  'url',
  'voiceUrl',
  'downloadUrl',
  'soundUrl',
  'soundURL',
  'listenUrl',
  'stAudioUrl',
  'stAudioFile',
]
const IMAGE_URL_KEYS = [
  'imageUrl',
  'imageURL',
  'image_url',
  'imgUrl',
  'imgURL',
  'thumbnailUrl',
  'thumbnail_url',
  'thumbUrl',
  'firstImage',
  'firstimage',
]
const NO_AUDIO = 'NO_AUDIO'
const AUDIO_CACHE_TTL = 1000 * 60 * 60
const AUDIO_CACHE_PREFIX = 'officialAudio:v5:'
const audioRequestCache = new Map()

export default function CourseSpotDetail() {
  const navigate = useNavigate()
  const { index } = useParams()
  const [course] = useState(() => readSession('selectedCourse') || [])
  const [selectedSpot] = useState(() => readSession('selectedSpot'))
  const [selectedDate] = useState(() => readSession('selectedDate'))
  const item = course[Number(index)]
  const [dbExperience, setDbExperience] = useState(null)
  const [officialAudioUrl, setOfficialAudioUrl] = useState('')
  const [officialAudioError, setOfficialAudioError] = useState('')
  const [officialStories, setOfficialStories] = useState([])
  const [loading, setLoading] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [missionSpeaking, setMissionSpeaking] = useState(false)
  const [isStoryOpen, setIsStoryOpen] = useState(false)
  const [answer, setAnswer] = useState(() => readAnswer(item, selectedSpot, selectedDate))
  const [answerSaved, setAnswerSaved] = useState(false)

  const progressKey = useMemo(
    () => `courseProgress:${selectedSpot?.name || 'unknown'}:${selectedDate?.baseYmd || 'no-date'}`,
    [selectedDate?.baseYmd, selectedSpot?.name]
  )
  const content = item?.experienceContent || dbExperience
  const details = useMemo(() => createCourseItemDetails(item, content), [content, item])
  const categoryLabel = content?.category || CATEGORY_LABELS[item?.rlteCtgryLclsNm] || item?.rlteCtgryLclsNm
  const displayRegion = content?.region || selectedSpot?.area || item?.rlteCtgryMclsNm
  const displayTitle = content?.title || item?.rlteTatsNm
  const officialStory = useMemo(
    () => officialStories.find(story => getOfficialAudioUrl(story)) || officialStories[0],
    [officialStories]
  )
  const officialImageUrl = getOfficialImageUrl(officialStory)
  const officialTitle = officialStory?.audioTitle || officialStory?.title || displayTitle
  const spotKey = item?.experienceContent?.api_title ||
    item?.api_title ||
    item?.title ||
    item?.name ||
    item?.rlteTatsNm ||
    ''
  const badges = [
    { label: '공공데이터', tone: 'gray' },
    content && { label: '체험 콘텐츠 있음', tone: 'green' },
    officialAudioUrl && { label: '공식 오디오', tone: 'gray' },
  ].filter(Boolean)

  useEffect(() => {
    if (!item) {
      navigate('/result', { replace: true })
      return
    }

    let ignore = false

    async function loadExperience() {
      if (isMealItem(item) || isRestItem(item)) {
        setLoading(false)
        return
      }

      if (item.experienceContent) {
        setDbExperience(item.experienceContent)
        setLoading(false)
        return
      }

      const experience = await findExperienceContentFromDB(item.rlteTatsNm)
      if (!ignore) {
        setDbExperience(experience)
        setLoading(false)
      }
    }

    loadExperience()

    return () => {
      ignore = true
    }
  }, [item, navigate])

  useEffect(() => {
    if (!item || !spotKey || isMealItem(item) || isRestItem(item)) return

    let ignore = false

    async function loadOfficialAudio() {
      try {
        const spot = item
        const normalizedSpotKey = normalizeSpotName(spotKey)
        const cacheKey = `${AUDIO_CACHE_PREFIX}${normalizedSpotKey}`
        const audioResult = await getOfficialAudioResult({ cacheKey, spot, spotKey })

        if (!ignore) {
          const nextStories = audioResult.stories || []
          setOfficialStories(prev => (areSameStories(prev, nextStories) ? prev : nextStories))
          setOfficialAudioUrl(prev => (prev === audioResult.url ? prev : audioResult.url))
          setOfficialAudioError(prev => (prev === audioResult.error ? prev : audioResult.error || ''))
        }
      } catch (error) {
        console.warn('공식 오디오 조회 실패:', error)
        if (!ignore) {
          setOfficialStories(prev => (prev.length === 0 ? prev : []))
          setOfficialAudioUrl(prev => (prev === '' ? prev : ''))
          setOfficialAudioError('공식 오디오를 불러오지 못했습니다.')
        }
      }
    }

    loadOfficialAudio()

    return () => {
      ignore = true
    }
  }, [item, spotKey])

  useEffect(() => stopSpeaking, [])

  function handleSpeakStory() {
    if (!details.story) return
    speakText(details.story)
    setSpeaking(true)
    setMissionSpeaking(false)
  }

  function handleSpeakMission() {
    if (!details.mission) return
    speakText(details.mission)
    setMissionSpeaking(true)
    setSpeaking(false)
  }

  function handleStop() {
    stopSpeaking()
    setSpeaking(false)
    setMissionSpeaking(false)
  }

  function handleSaveAnswer() {
    localStorage.setItem(makeAnswerKey(item, selectedSpot, selectedDate), answer)
    setAnswerSaved(true)
  }

  function handleComplete() {
    const current = readCourseProgress(progressKey)
    const itemId = getCourseItemId(item)
    writeCourseProgress(progressKey, { ...current, [itemId]: true })
    stopSpeaking()
    navigate('/result')
  }

  if (!item || loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-400">장소 정보를 불러오는 중...</p>
      </div>
    )
  }

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <button onClick={() => navigate('/result')} className="text-emerald-300 text-sm mb-2">
          코스로 돌아가기
        </button>
        <h1 className="text-2xl font-bold">{displayTitle}</h1>
        <p className="text-emerald-200 text-sm mt-1">
          {displayRegion}
          {categoryLabel ? ` · ${categoryLabel}` : ''}
        </p>
      </div>

      <div className="px-5 mt-5">
        <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
          {details.intro && <p className="text-sm text-gray-700 leading-relaxed mb-3">{details.intro}</p>}
          <div className="flex flex-wrap gap-1">
            {badges.map(badge => (
              <span
                key={badge.label}
                className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${
                  badge.tone === 'gray'
                    ? 'bg-gray-100 text-gray-500'
                    : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                {badge.label}
              </span>
            ))}
          </div>
        </section>

        {officialAudioUrl && (
          <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
            {officialImageUrl && (
              <img
                src={officialImageUrl}
                alt={officialTitle}
                className="w-full h-44 object-cover rounded-xl mb-4 bg-gray-100"
              />
            )}
            <p className="text-sm font-bold text-gray-800">공식 오디오 가이드</p>
            {officialTitle && officialTitle !== displayTitle && (
              <p className="text-xs text-gray-400 mt-1">{officialTitle}</p>
            )}
            <p className="text-xs text-gray-500 mt-1 mb-3">한국관광공사에서 제공하는 공식 관광 해설입니다.</p>
            <audio controls preload="none" src={officialAudioUrl} className="w-full" />
            {officialStories.length > 0 && (
              <p className="text-xs text-gray-400 mt-2">공식 스토리 {officialStories.length}개 중 재생 가능한 해설입니다.</p>
            )}
          </section>
        )}

        {!officialAudioUrl && officialAudioError && (
          <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
            <p className="text-sm font-bold text-gray-800">공식 오디오 가이드</p>
            <p className="text-xs text-gray-500 mt-1">{officialAudioError}</p>
          </section>
        )}

        {details.story && (
          <section className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 mb-4">
            <p className="text-xs text-emerald-600 font-bold mb-3">OdiTrail 체험형 해설</p>
            <div className="flex gap-2">
              <button
                onClick={handleSpeakStory}
                className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold"
              >
                체험형 해설 듣기
              </button>
              <button
                onClick={handleStop}
                className="bg-white border border-gray-200 text-gray-500 px-4 py-2.5 rounded-xl text-sm font-bold"
              >
                정지
              </button>
            </div>
            {speaking && <p className="text-xs text-emerald-600 mt-2">체험형 해설을 재생 중입니다.</p>}

            <button
              onClick={() => setIsStoryOpen(prev => !prev)}
              className="text-xs text-emerald-700 font-semibold mt-4"
            >
              {isStoryOpen ? '해설문 접기' : '해설문 보기'}
            </button>

            {isStoryOpen && (
              <div className="flex gap-3 items-start mt-3">
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
                  O
                </div>
                <div className="bg-white border border-emerald-100 rounded-2xl rounded-tl-sm px-4 py-3">
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{details.story}</p>
                </div>
              </div>
            )}
          </section>
        )}

        {details.mission && (
          <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <p className="text-sm font-bold text-gray-800">미션</p>
              <div className="flex gap-2">
                <button
                  onClick={handleSpeakMission}
                  className="bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg text-xs font-bold"
                >
                  미션 듣기
                </button>
                <button
                  onClick={handleStop}
                  className="bg-white border border-gray-200 text-gray-500 px-3 py-2 rounded-lg text-xs font-bold"
                >
                  정지
                </button>
              </div>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">{details.mission}</p>
            {missionSpeaking && <p className="text-xs text-emerald-600 mt-2">미션을 재생 중입니다.</p>}
          </section>
        )}

        {details.question && (
          <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
            <p className="text-sm font-bold text-gray-800">질문</p>
            <p className="text-sm text-gray-600 mt-2 leading-relaxed">{details.question}</p>
            <textarea
              value={answer}
              onChange={event => {
                setAnswer(event.target.value)
                setAnswerSaved(false)
              }}
              placeholder="나만의 답변을 남겨보세요."
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-emerald-400 mt-3 min-h-28 resize-none"
            />
            <button
              onClick={handleSaveAnswer}
              className="bg-gray-900 text-white px-4 py-2.5 rounded-xl text-sm font-bold mt-3"
            >
              작성 완료
            </button>
            {answerSaved && <p className="text-xs text-emerald-600 mt-2">답변을 저장했습니다.</p>}
          </section>
        )}

        <button
          onClick={handleComplete}
          className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base"
        >
          완료하기
        </button>
      </div>
    </div>
  )
}

function createCourseItemDetails(item, experience) {
  if (isMealItem(item)) {
    return {
      intro: '여행 중 잠시 쉬어가는 식사 시간입니다.',
      story: '',
      mission: '',
      question: '',
    }
  }

  if (isRestItem(item)) {
    return {
      intro: '다음 장소로 이동하기 전 잠시 쉬어가는 시간입니다.',
      story: '',
      mission: '',
      question: '',
    }
  }

  return {
    intro: experience?.intro || '',
    story: experience?.story || '',
    mission: experience?.mission || '',
    question: experience?.question || '',
  }
}

function getMatchedAudioSpot(spot, experienceContent) {
  const matchName = getAudioKeyword(spot, experienceContent)
  const normalizedMatchName = normalizeSpotName(matchName)

  return spot?.audioSpot ||
    AUDIO_SPOTS.find(item => normalizeSpotName(item.title) === normalizedMatchName) ||
    findAudioSpot(matchName)
}

function getAudioKeyword(spot, experienceContent, matchedAudioSpot) {
  return experienceContent?.api_title ||
    spot?.experienceContent?.api_title ||
    spot?.api_title ||
    matchedAudioSpot?.title ||
    spot?.title ||
    spot?.name ||
    spot?.rlteTatsNm ||
    ''
}

function getOfficialAudioUrl(item) {
  if (!item) return ''

  const value = AUDIO_URL_KEYS.map(key => item?.[key]).find(isNonEmptyString) ||
    item?.officialAudio?.url ||
    item?.officialAudio?.audioUrl ||
    item?.raw?.audioUrl ||
    item?.raw?.audio_url ||
    item?.raw?.audio ||
    item?.raw?.playUrl ||
    item?.raw?.mp3Url ||
    item?.raw?.fileUrl ||
    item?.raw?.voiceUrl ||
    item?.raw?.downloadUrl ||
    findUrlDeep(item)

  return isNonEmptyString(value) ? normalizeAudioUrl(value) : ''
}

function getOfficialImageUrl(item) {
  if (!item) return ''

  const value = IMAGE_URL_KEYS.map(key => item?.[key]).find(isNonEmptyString) ||
    item?.raw?.imageUrl ||
    item?.raw?.image_url ||
    item?.raw?.thumbnailUrl ||
    item?.raw?.thumbnail_url ||
    findImageUrlDeep(item)

  return isNonEmptyString(value) ? normalizeImageUrl(value) : ''
}

async function getOfficialAudioResult({ cacheKey, spot, spotKey }) {
  const cachedAudio = readAudioCache(cacheKey)
  if (cachedAudio) {
    const url = cachedAudio === NO_AUDIO ? '' : cachedAudio
    console.log('officialAudioUrl:', url)
    return { stories: [], url, error: '' }
  }

  if (!audioRequestCache.has(cacheKey)) {
    const request = fetchOfficialAudioResult({ cacheKey, spot, spotKey }).catch(error => {
      audioRequestCache.delete(cacheKey)
      throw error
    })
    audioRequestCache.set(cacheKey, request)
  }

  return audioRequestCache.get(cacheKey)
}

async function fetchOfficialAudioResult({ cacheKey, spot, spotKey }) {
  const audioContent = { api_title: spotKey, title: spotKey }
  const matchedAudioSpot = getMatchedAudioSpot(spot, audioContent)
  const directAudioUrl =
    getOfficialAudioUrl(spot) ||
    getOfficialAudioUrl(spot?.apiSpot) ||
    getOfficialAudioUrl(matchedAudioSpot)

  console.log('detail spot:', spot)
  console.log('matched audio spot:', matchedAudioSpot)

  if (directAudioUrl) {
    console.log('audio stories:', [])
    console.log('officialAudioUrl:', directAudioUrl)
    writeAudioCache(cacheKey, directAudioUrl)
    return { stories: [], url: directAudioUrl, error: '' }
  }

  if (!matchedAudioSpot) {
    console.log('no matched audio spot - skip official audio API')
    writeAudioCache(cacheKey, NO_AUDIO)
    return { stories: [], url: '', error: '' }
  }

  if (!matchedAudioSpot.tid || !matchedAudioSpot.tlid) {
    console.log('matched audio spot has no tid/tlid - skip official audio API')
    writeAudioCache(cacheKey, NO_AUDIO)
    return { stories: [], url: '', error: '' }
  }

  const stories = await getAudioStories({
    tid: matchedAudioSpot.tid,
    tlid: matchedAudioSpot.tlid,
    langCode: 'ko',
  })
  let nextStories = stories || []
  let firstPlayableStory = nextStories.find(story => getOfficialAudioUrl(story))
  let url = getOfficialAudioUrl(firstPlayableStory)
  let canCacheNoAudio = true

  if (!url) {
    try {
      console.log('storyBasedList 오디오 없음 - keyword 재검색:', spotKey)
      const fallbackStories = await getAudioStories({ keyword: spotKey, langCode: 'ko' })
      nextStories = fallbackStories || []
      firstPlayableStory = nextStories.find(story => getOfficialAudioUrl(story))
      url = getOfficialAudioUrl(firstPlayableStory)
    } catch (error) {
      canCacheNoAudio = false
      console.warn('공식 오디오 키워드 재검색 실패:', error)
      if (error.status === 429) {
        return {
          stories: nextStories,
          url: '',
          error: '공식 오디오를 불러오지 못했습니다.',
        }
      }
    }
  }

  console.log('audio stories:', nextStories)
  console.log('officialAudioUrl:', url)

  if (url || canCacheNoAudio) {
    writeAudioCache(cacheKey, url || NO_AUDIO)
  }

  return { stories: nextStories, url, error: '' }
}

function findUrlDeep(value) {
  if (!value || typeof value !== 'object') return ''

  for (const [key, nestedValue] of Object.entries(value)) {
    if (isNonEmptyString(nestedValue) && isLikelyAudioUrlKey(key) && isLikelyPlayableUrl(nestedValue)) {
      return nestedValue
    }
  }

  for (const nestedValue of Object.values(value)) {
    if (nestedValue && typeof nestedValue === 'object') {
      const nestedUrl = findUrlDeep(nestedValue)
      if (nestedUrl) return nestedUrl
    }
  }

  return ''
}

function findImageUrlDeep(value) {
  if (!value || typeof value !== 'object') return ''

  for (const [key, nestedValue] of Object.entries(value)) {
    if (isNonEmptyString(nestedValue) && isLikelyImageUrlKey(key) && isLikelyImageUrl(nestedValue)) {
      return nestedValue
    }
  }

  for (const nestedValue of Object.values(value)) {
    if (nestedValue && typeof nestedValue === 'object') {
      const nestedUrl = findImageUrlDeep(nestedValue)
      if (nestedUrl) return nestedUrl
    }
  }

  return ''
}

function readAudioCache(cacheKey) {
  if (typeof sessionStorage === 'undefined') return ''

  try {
    const cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null')
    if (!cached) return ''
    if (cached.expiresAt && cached.expiresAt < Date.now()) {
      sessionStorage.removeItem(cacheKey)
      return ''
    }
    return cached.value || ''
  } catch {
    return ''
  }
}

function writeAudioCache(cacheKey, value) {
  if (typeof sessionStorage === 'undefined') return

  try {
    sessionStorage.setItem(cacheKey, JSON.stringify({
      value,
      expiresAt: Date.now() + AUDIO_CACHE_TTL,
    }))
  } catch {
    // 캐시 저장 실패는 화면 표시를 막지 않습니다.
  }
}

function areSameStories(prevStories, nextStories) {
  if (prevStories.length !== nextStories.length) return false

  return prevStories.every((story, index) => {
    const nextStory = nextStories[index]
    return getStoryIdentity(story) === getStoryIdentity(nextStory)
  })
}

function getStoryIdentity(story) {
  if (!story) return ''
  return story.stlid || story.tlid || story.tid || story.title || story.name || getOfficialAudioUrl(story)
}

function isLikelyAudioUrlKey(key) {
  const normalizedKey = key.toLowerCase()
  return ['audio', 'url', 'mp3', 'file', 'voice', 'download', 'play', 'sound'].some(part =>
    normalizedKey.includes(part)
  )
}

function isLikelyImageUrlKey(key) {
  const normalizedKey = key.toLowerCase()
  return ['image', 'img', 'thumb', 'photo', 'picture'].some(part =>
    normalizedKey.includes(part)
  )
}

function isLikelyPlayableUrl(value) {
  return /^https?:\/\//i.test(value) || /\.(mp3|m4a|wav|ogg)(\?|$)/i.test(value)
}

function isLikelyImageUrl(value) {
  return /^https?:\/\//i.test(value) || /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(value)
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim()
}

function normalizeAudioUrl(value) {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('//')) return `https:${trimmed}`
  return trimmed.replace(/^http:\/\//, 'https://')
}

function normalizeImageUrl(value) {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('//')) return `https:${trimmed}`
  return trimmed.replace(/^http:\/\//, 'https://')
}

function normalizeSpotName(value = '') {
  return value.replace(/\s/g, '').trim()
}

function getCourseItemId(item) {
  return item.rlteTatsCd || `${item.order}-${item.rlteTatsNm}`
}

function makeAnswerKey(item, selectedSpot, selectedDate) {
  return `courseAnswer:${selectedSpot?.name || 'unknown'}:${selectedDate?.baseYmd || 'no-date'}:${getCourseItemId(item)}`
}

function readAnswer(item, selectedSpot, selectedDate) {
  if (!item) return ''
  return localStorage.getItem(makeAnswerKey(item, selectedSpot, selectedDate)) || ''
}

function readCourseProgress(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}')
  } catch {
    return {}
  }
}

function writeCourseProgress(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function isMealItem(item) {
  return item?.rlteCtgryLclsNm === '식사' || item?.rlteCtgryLclsNm === '음식'
}

function isRestItem(item) {
  return item?.rlteCtgryLclsNm === '휴식'
}

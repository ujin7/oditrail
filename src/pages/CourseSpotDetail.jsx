import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AUDIO_SPOTS, findAudioSpot } from '../api/audioSpots'
import { getAudioStories } from '../api/tourApi'
import CourseMap from '../components/CourseMap'
import OfficialScriptToggle from '../components/OfficialScriptToggle'
import { getAudioUrl, getImageUrl, getPlayableAudioItems } from '../utils/audioUrl'
import { enrichCourseWithLocalPlaces, hasLocalPlaceItems } from '../utils/enrichCourseWithLocalPlaces'
import {
  findExperienceContentFromDB,
  speakText,
  stopSpeaking,
} from '../utils/experience'
import {
  completeCourseItem,
  getCourseCategoryLabel,
  getCourseItemId,
  isMealItem,
  isRestItem,
} from '../utils/course'
import { getErrorMessage, isRateLimitError, logHandledError, withFallback } from '../utils/errors'
import { logger } from '../utils/logger'
import {
  getLocalStorage,
  getSessionStorage,
  readJsonStorage,
  readTextStorage,
  removeStorageItem,
  writeJsonStorage,
  writeTextStorage,
} from '../utils/storage'
import { useTripStore } from '../stores/tripStore'
const NO_AUDIO = 'NO_AUDIO'
const AUDIO_CACHE_TTL = 1000 * 60 * 60
const AUDIO_CACHE_PREFIX = 'officialAudio:v6:'
const audioRequestCache = new Map()

export default function CourseSpotDetail() {
  const navigate = useNavigate()
  const { index } = useParams()
  const selectedCourse = useTripStore(state => state.selectedCourse || [])
  const storedSelectedSpot = useTripStore(state => state.selectedSpot)
  const storedSelectedDate = useTripStore(state => state.selectedDate)
  const currentTrip = useTripStore(state => state.currentTrip)
  const currentIndex = useTripStore(state => state.currentIndex)
  const setCurrentTrip = useTripStore(state => state.setCurrentTrip)
  const setCurrentIndex = useTripStore(state => state.setCurrentIndex)
  const goNextSpot = useTripStore(state => state.goNextSpot)
  const course = currentTrip?.course || selectedCourse
  const itemIndex = Number.isFinite(Number(index)) ? Number(index) : currentIndex
  const selectedSpot = currentTrip?.spot || storedSelectedSpot
  const selectedDate = currentTrip?.date || storedSelectedDate
  const item = course[itemIndex]
  const progressLabel = `${Math.min(itemIndex + 1, course.length)} / ${course.length}`
  const [dbExperience, setDbExperience] = useState(null)
  const [officialAudioUrl, setOfficialAudioUrl] = useState('')
  const [officialAudioError, setOfficialAudioError] = useState('')
  const [officialStories, setOfficialStories] = useState([])
  const [loading, setLoading] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [isStoryOpen, setIsStoryOpen] = useState(false)
  const [answer, setAnswer] = useState(() => readAnswer(item, selectedSpot, selectedDate))
  const [answerSaved, setAnswerSaved] = useState(false)
  const [missionProgress, setMissionProgress] = useState(() => readMissionProgress(item))

  const content = item?.experienceContent || dbExperience
  const details = useMemo(() => createCourseItemDetails(item, content), [content, item])
  const missionSteps = useMemo(() => parseMissionSteps(details.mission), [details.mission])
  const categoryLabel = content?.category || getCourseCategoryLabel(item?.rlteCtgryLclsNm)
  const displayRegion = content?.region || selectedSpot?.area || item?.rlteCtgryMclsNm
  const displayTitle = content?.title || item?.rlteTatsNm
  const officialStory = useMemo(
    () => officialStories.find(story => getAudioUrl(story)) || officialStories[0],
    [officialStories]
  )
  const playableOfficialStories = useMemo(
    () => getPlayableAudioItems(officialStories),
    [officialStories]
  )
  const officialImageUrl = getImageUrl(officialStory)
  const officialTitle = officialStory?.audioTitle || officialStory?.title || displayTitle
  const canShowOfficialAudio = Boolean(item && !item.isScheduleSlot && !isMealItem(item) && !isRestItem(item))
  const isLocalPlace = Boolean(item?.isLocalPlace)
  const spotKey = item?.experienceContent?.api_title ||
    item?.api_title ||
    item?.title ||
    item?.name ||
    item?.rlteTatsNm ||
    ''
  const badges = [
    isLocalPlace ? { label: '카카오 로컬', tone: 'green' } : { label: '공공데이터', tone: 'gray' },
    isLocalPlace && { label: getLocalPlaceTypeLabel(item), tone: 'gray' },
    content && { label: '체험 콘텐츠 있음', tone: 'green' },
    canShowOfficialAudio && officialAudioUrl && { label: '공식 오디오', tone: 'gray' },
  ].filter(Boolean)

  useEffect(() => {
    if (!item) {
      navigate(currentTrip ? '/journey' : '/result', { replace: true })
      return
    }

    let ignore = false

    async function loadExperience() {
      setLoading(true)
      setDbExperience(null)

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
  }, [currentTrip, item, navigate])

  useEffect(() => {
    if (currentTrip && itemIndex !== currentIndex) {
      setCurrentIndex(itemIndex)
    }
  }, [currentIndex, currentTrip, itemIndex, setCurrentIndex])

  useEffect(() => {
    if (!currentTrip?.course?.length || currentTrip.localPlacesEnriched) return

    let ignore = false

    async function enrichCurrentTrip() {
      const nextCourse = await enrichCourseWithLocalPlaces(currentTrip.course, currentTrip.spot || selectedSpot)
      if (ignore) return
      const changed = hasCourseChanged(currentTrip.course, nextCourse)
      const hasLocalPlaces = hasLocalPlaceItems(nextCourse)
      if (!changed && !hasLocalPlaces) return

      setCurrentTrip({
        ...currentTrip,
        course: changed ? nextCourse : currentTrip.course,
        localPlacesEnriched: hasLocalPlaces,
      })
    }

    enrichCurrentTrip()

    return () => {
      ignore = true
    }
  }, [currentTrip, selectedSpot, setCurrentTrip])

  useEffect(() => {
    let ignore = false

    async function loadOfficialAudio() {
      setOfficialStories([])
      setOfficialAudioUrl('')
      setOfficialAudioError('')

      if (!item || !spotKey || !canShowOfficialAudio) return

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
        logHandledError('공식 오디오 조회 실패:', error)
        if (!ignore) {
          setOfficialStories(prev => (prev.length === 0 ? prev : []))
          setOfficialAudioUrl(prev => (prev === '' ? prev : ''))
          setOfficialAudioError(getErrorMessage(error, '공식 오디오를 불러오지 못했습니다.'))
        }
      }
    }

    loadOfficialAudio()

    return () => {
      ignore = true
    }
  }, [canShowOfficialAudio, item, spotKey])

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnswer(readAnswer(item, selectedSpot, selectedDate))
      setAnswerSaved(false)
      setMissionProgress(readMissionProgress(item))
    }, 0)

    return () => clearTimeout(timer)
  }, [item, selectedDate, selectedSpot])

  useEffect(() => stopSpeaking, [])

  function handleSpeakStory() {
    if (!details.story) return
    speakText(details.story)
    setSpeaking(true)
  }

  function handleStop() {
    stopSpeaking()
    setSpeaking(false)
  }

  function handleSaveAnswer() {
    writeTextStorage(getLocalStorage(), makeAnswerKey(item, selectedSpot, selectedDate), answer)
    setAnswerSaved(true)
  }

  function handleToggleMissionStep(index) {
    const nextProgress = {
      ...missionProgress,
      [index]: !missionProgress[index],
    }

    writeJsonStorage(getLocalStorage(), makeMissionProgressKey(item), nextProgress)
    setMissionProgress(nextProgress)
  }

  function handleComplete() {
    completeCourseItem({ item, spot: selectedSpot, date: selectedDate })
    stopSpeaking()

    if (currentTrip && itemIndex < course.length - 1) {
      const nextIndex = goNextSpot()
      navigate(`/course-spot/${nextIndex}`)
      return
    }

    if (currentTrip) {
      navigate('/journey-summary')
      return
    }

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
        <button onClick={() => navigate(currentTrip ? '/journey' : '/result')} className="text-emerald-300 text-sm mb-2">
          {currentTrip ? '여행으로 돌아가기' : '코스로 돌아가기'}
        </button>
        <h1 className="text-2xl font-bold">{displayTitle}</h1>
        <p className="text-emerald-200 text-sm mt-1">
          {displayRegion}
          {categoryLabel ? ` · ${categoryLabel}` : ''}
        </p>
        {currentTrip && (
          <p className="text-emerald-100 text-sm mt-3">현재 여행 {progressLabel}</p>
        )}
      </div>

      <div className="px-5 mt-5">
        {currentTrip && (
          <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-gray-400">현재 장소</p>
                <p className="text-lg font-bold text-gray-800 mt-1">{item.rlteTatsNm}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {progressLabel}
                  {item.timeLabel ? ` · ${item.timeLabel}` : ''}
                </p>
              </div>
              <button
                onClick={handleComplete}
                className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold shrink-0"
              >
                {itemIndex < course.length - 1 ? '다음 장소' : '여행 완료'}
              </button>
            </div>
          </section>
        )}

        {currentTrip && (
          <CourseMap course={course} currentIndex={itemIndex} title="현재 코스 지도" />
        )}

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

        {isLocalPlace && (
          <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
            <p className="text-xs text-emerald-600 font-bold mb-1">
              {isMealItem(item) ? '점심 장소' : '쉬어가기'}
            </p>
            <h2 className="text-lg font-bold text-gray-800">{item.rlteTatsNm}</h2>
            <p className="text-sm text-gray-500 mt-2 leading-relaxed">
              카카오 로컬에서 찾은 {isMealItem(item) ? '주변 식사 장소' : '주변 카페'}예요.
              다음 장소로 이동하기 전 잠시 머무르기 좋은 지점으로 코스에 넣었어요.
            </p>

            <div className="grid grid-cols-1 gap-2 mt-4">
              {item.address && <LocalInfoRow label="주소" value={item.address} />}
              {item.kakaoCategoryName && <LocalInfoRow label="분류" value={item.kakaoCategoryName} />}
              {Number.isFinite(Number(item.distance)) && (
                <LocalInfoRow label="거리" value={`이전 장소 기준 약 ${formatDistance(item.distance)}`} />
              )}
              {item.phone && <LocalInfoRow label="전화" value={item.phone} />}
            </div>

            {item.placeUrl && (
              <a
                href={item.placeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center w-full bg-emerald-600 text-white py-3 rounded-xl font-bold text-sm mt-4"
              >
                카카오맵에서 보기
              </a>
            )}
          </section>
        )}

        {canShowOfficialAudio && officialAudioUrl && (
          <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
            {officialImageUrl && (
              <img
                src={officialImageUrl}
                alt={officialTitle}
                className="w-full h-44 object-cover rounded-xl mb-4 bg-gray-100"
              />
            )}
            <p className="text-xs text-emerald-600 font-bold mb-1">1. 오디오 듣기</p>
            <p className="text-sm font-bold text-gray-800">공식 오디오 가이드</p>
            {officialTitle && officialTitle !== displayTitle && (
              <p className="text-xs text-gray-400 mt-1">{officialTitle}</p>
            )}
            <p className="text-xs text-gray-500 mt-1 mb-3">한국관광공사에서 제공하는 공식 관광 해설입니다.</p>
            {playableOfficialStories.length > 0 ? (
              <div className="flex flex-col gap-3">
                {playableOfficialStories.map((story, idx) => (
                  <div key={getStoryIdentity(story) || `${getAudioUrl(story)}-${idx}`}>
                    <p className="text-xs font-semibold text-gray-500 mb-1">
                      {getStoryTitle(story, idx)}
                    </p>
                    <audio controls preload="none" src={getAudioUrl(story)} className="w-full" />
                    <OfficialScriptToggle script={story.script} />
                  </div>
                ))}
              </div>
            ) : (
              <>
                <audio controls preload="none" src={officialAudioUrl} className="w-full" />
                <OfficialScriptToggle script={officialStory?.script} />
              </>
            )}
            <p className="text-xs text-gray-400 mt-2">
              재생 가능한 공식 오디오 {playableOfficialStories.length || 1}개를 표시합니다.
            </p>
          </section>
        )}

        {canShowOfficialAudio && !officialAudioUrl && officialAudioError && (
          <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
            <p className="text-sm font-bold text-gray-800">공식 오디오 가이드</p>
            <p className="text-xs text-gray-500 mt-1">{officialAudioError}</p>
          </section>
        )}

        {details.story && (
          <section className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 mb-4">
            <p className="text-xs text-emerald-600 font-bold mb-1">2. 해설 보기</p>
            <p className="text-sm text-emerald-900 font-bold mb-3">OdiTrail 체험형 해설</p>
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
          <section className="bg-white border border-gray-100 rounded-2xl px-6 py-5 shadow-sm mb-4">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs text-emerald-600 font-bold mb-1">3. 체험하기</p>
                <p className="text-sm font-bold text-gray-800">미션</p>
              </div>
              <div className="flex gap-2">
                <span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full text-xs font-bold">
                  진행중
                </span>
                <span className="bg-gray-100 text-gray-500 px-2 py-1 rounded-full text-xs font-bold">
                  체험 추천
                </span>
              </div>
            </div>

            {missionSteps.length > 0 ? (
              <div className="flex flex-col gap-3">
                {missionSteps.map((step, index) => (
                  <button
                    key={`${step}-${index}`}
                    onClick={() => handleToggleMissionStep(index)}
                    className={`flex gap-4 items-start text-left border rounded-xl px-4 py-4 transition ${
                      missionProgress[index]
                        ? 'bg-emerald-50/80 border-emerald-100 opacity-75'
                        : 'bg-gray-50 border-gray-100'
                    }`}
                  >
                    <span className={`w-7 h-7 rounded-lg border flex items-center justify-center text-xs shrink-0 mt-0.5 ${
                      missionProgress[index]
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-gray-300 text-transparent'
                    }`}>
                      ✓
                    </span>
                    <span className={`text-sm leading-relaxed ${
                      missionProgress[index] ? 'text-gray-500 line-through decoration-gray-300' : 'text-gray-700'
                    }`}>
                      {step}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{details.mission}</p>
            )}

            <p className="text-xs text-gray-400 mt-4">
              천천히 둘러보며 가장 기억에 남는 장면을 찾아보세요.
            </p>
          </section>
        )}

        {details.question && (
          <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
            <p className="text-xs text-emerald-600 font-bold mb-1">4. 기록하기</p>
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

        {!currentTrip && (
          <button
            onClick={handleComplete}
            className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base"
          >
            완료하기
          </button>
        )}
      </div>
    </div>
  )
}

function createCourseItemDetails(item, experience) {
  if (item?.isLocalPlace) {
    return {
      intro: `${item.rlteTatsNm}은 카카오 로컬에서 찾은 ${isMealItem(item) ? '주변 식사 장소' : '주변 카페'}입니다.`,
      story: '',
      mission: '',
      question: '',
    }
  }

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

async function getOfficialAudioResult({ cacheKey, spot, spotKey }) {
  const cachedAudio = readAudioCache(cacheKey)
  if (cachedAudio) {
    if (cachedAudio === NO_AUDIO) {
      logger.debug('officialAudioUrl:', '')
      return { stories: [], url: '', error: '' }
    }

    const url = typeof cachedAudio === 'string' ? cachedAudio : cachedAudio.url || ''
    logger.debug('officialAudioUrl:', url)
    return {
      stories: typeof cachedAudio === 'string' ? [] : cachedAudio.stories || [],
      url,
      error: typeof cachedAudio === 'string' ? '' : cachedAudio.error || '',
    }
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
    getAudioUrl(spot) ||
    getAudioUrl(spot?.apiSpot) ||
    getAudioUrl(matchedAudioSpot)

  logger.debug('detail spot:', spot)
  logger.debug('matched audio spot:', matchedAudioSpot)

  if (directAudioUrl) {
    logger.debug('audio stories:', [])
    logger.debug('officialAudioUrl:', directAudioUrl)
    const directStory = {
      title: matchedAudioSpot?.title || spotKey,
      audioUrl: directAudioUrl,
    }
    const result = { stories: [directStory], url: directAudioUrl, error: '' }
    writeAudioCache(cacheKey, result)
    return result
  }

  if (!matchedAudioSpot) {
    logger.debug('no matched audio spot - skip official audio API')
    writeAudioCache(cacheKey, NO_AUDIO)
    return { stories: [], url: '', error: '' }
  }

  if (!matchedAudioSpot.tid || !matchedAudioSpot.tlid) {
    logger.debug('matched audio spot has no tid/tlid - skip official audio API')
    writeAudioCache(cacheKey, NO_AUDIO)
    return { stories: [], url: '', error: '' }
  }

  const stories = await getAudioStories({
    tid: matchedAudioSpot.tid,
    tlid: matchedAudioSpot.tlid,
    langCode: 'ko',
  })
  let nextStories = stories || []
  let playableStories = getPlayableAudioItems(nextStories)
  let url = getAudioUrl(playableStories[0])
  let canCacheNoAudio = true

  if (!url) {
    const fallbackResult = await withFallback(async () => {
      logger.debug('storyBasedList 오디오 없음 - keyword 재검색:', spotKey)
      const fallbackStories = await getAudioStories({ keyword: spotKey, langCode: 'ko' })
      return { stories: fallbackStories || [], error: null }
    }, error => ({ stories: [], error }), '공식 오디오 키워드 재검색 실패')

    if (fallbackResult.error) {
      canCacheNoAudio = false
      if (isRateLimitError(fallbackResult.error)) {
        return {
          stories: nextStories,
          url: '',
          error: '공식 오디오를 불러오지 못했습니다.',
        }
      }
    } else {
      nextStories = fallbackResult.stories
      playableStories = getPlayableAudioItems(nextStories)
      url = getAudioUrl(playableStories[0])
    }
  }

  logger.debug('audio stories:', nextStories)
  logger.debug('officialAudioUrl:', url)

  const result = { stories: playableStories.length ? playableStories : nextStories, url, error: '' }

  if (url || canCacheNoAudio) {
    writeAudioCache(cacheKey, url ? result : NO_AUDIO)
  }

  return result
}

function readAudioCache(cacheKey) {
  const storage = getSessionStorage()
  const cached = readJsonStorage(storage, cacheKey)
  if (!cached) return ''
  if (cached.expiresAt && cached.expiresAt < Date.now()) {
    removeStorageItem(storage, cacheKey)
    return ''
  }
  return cached.value || ''
}

function writeAudioCache(cacheKey, value) {
  writeJsonStorage(getSessionStorage(), cacheKey, {
    value,
    expiresAt: Date.now() + AUDIO_CACHE_TTL,
  })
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
  return story.stlid || story.tlid || story.tid || story.title || story.name || getAudioUrl(story)
}

function getStoryTitle(story, index) {
  return story?.audioTitle || story?.title || story?.name || `공식 오디오 ${index + 1}`
}

function LocalInfoRow({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-xl px-4 py-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-semibold text-gray-700 mt-1 leading-relaxed">{value}</p>
    </div>
  )
}

function getLocalPlaceTypeLabel(item) {
  if (isMealItem(item)) return '주변 식당'
  if (isRestItem(item)) return '주변 카페'
  return '주변 장소'
}

function formatDistance(distance) {
  const meters = Number(distance)
  if (!Number.isFinite(meters)) return ''
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)}km`
  return `${Math.round(meters)}m`
}

function normalizeSpotName(value = '') {
  return value.replace(/\s/g, '').trim()
}

function parseMissionSteps(mission = '') {
  const text = mission.trim()
  if (!text) return []

  const matches = [...text.matchAll(/(?:^|\n)\s*\d+\.\s*([\s\S]*?)(?=(?:\n\s*\d+\.\s*)|$)/g)]
  const steps = matches
    .map(match => match[1].trim())
    .filter(Boolean)

  return steps.length >= 2 ? steps : []
}

function hasCourseChanged(previousCourse = [], nextCourse = []) {
  if (previousCourse.length !== nextCourse.length) return true

  return nextCourse.some((item, index) => {
    const previous = previousCourse[index]
    return previous?.rlteTatsCd !== item?.rlteTatsCd ||
      previous?.rlteTatsNm !== item?.rlteTatsNm ||
      previous?.isLocalPlace !== item?.isLocalPlace
  })
}

function makeMissionProgressKey(item) {
  return `mission-progress-${getCourseItemId(item)}`
}

function readMissionProgress(item) {
  if (!item) return {}
  return readJsonStorage(getLocalStorage(), makeMissionProgressKey(item), {})
}

function makeAnswerKey(item, selectedSpot, selectedDate) {
  return `courseAnswer:${selectedSpot?.name || 'unknown'}:${selectedDate?.baseYmd || 'no-date'}:${getCourseItemId(item)}`
}

function readAnswer(item, selectedSpot, selectedDate) {
  if (!item) return ''
  return readTextStorage(getLocalStorage(), makeAnswerKey(item, selectedSpot, selectedDate))
}

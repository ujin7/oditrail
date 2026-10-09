import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchPlacesByKeyword } from '../api/kakaoLocalApi'
import { getRelatedSpots, getSpotList } from '../api/tourApi'
import CourseMap, { RouteMapPanel } from '../components/CourseMap'
import { PageBackButton } from '../components/layout'
import AuxiliarySpotNotice from '../components/result/AuxiliarySpotNotice'
import CourseStartButton from '../components/result/CourseStartButton'
import RecommendationReasonCard from '../components/result/RecommendationReasonCard'
import ResultCourseList from '../components/result/ResultCourseList'
import { createCongestionInsight, getRecommendationReasons } from '../utils/courseInsights'
import { isMealItem, isRestItem } from '../utils/course'
import { enrichCourseWithLocalPlaces, hasLocalPlaceItems } from '../utils/enrichCourseWithLocalPlaces'
import { generateCourse } from '../utils/generateCourse'
import { useTripStore } from '../stores/tripStore'
import { getErrorMessage } from '../utils/errors'
import { getExperienceContentsByRegionFromDB } from '../utils/experience'
import { formatCongestionRate, formatDateYmd, getCongestionLabel, parseCongestionRate } from '../utils/congestion'
import raonHappyImage from '../assets/characters/raon/happy.webp'

export default function Result() {
  const navigate = useNavigate()
  const spot = useTripStore(state => state.selectedSpot)
  const date = useTripStore(state => state.selectedDate)
  const setSelectedCourse = useTripStore(state => state.setSelectedCourse)
  const startTrip = useTripStore(state => state.startTrip)
  const [course, setCourse] = useState([])
  const [congestionInsight, setCongestionInsight] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isRouteMapOpen, setIsRouteMapOpen] = useState(false)
  const [placeQuery, setPlaceQuery] = useState('')
  const [placeResults, setPlaceResults] = useState([])
  const [placeSearchStatus, setPlaceSearchStatus] = useState('')
  const [isPlaceSearching, setIsPlaceSearching] = useState(false)
  const backTarget = getResultBackTarget(spot)

  const recommendationReasons = useMemo(
    () => getRecommendationReasons({ course, date, spot }),
    [course, date, spot]
  )

  const updateCourse = useCallback((nextCourse) => {
    const orderedCourse = reorderCourse(nextCourse)
    setCourse(orderedCourse)
    setSelectedCourse(orderedCourse)
  }, [setSelectedCourse])

  const loadCourse = useCallback(async () => {
    try {
      const [relatedItems, spotItems] = await Promise.all([
        getRelatedSpots({ areaCd: spot.areaCd, signguCd: spot.signguCd }),
        getSpotList({ areaCd: spot.areaCd, signguCd: spot.signguCd }),
      ])
      const dbContents = await getExperienceContentsByRegionFromDB(spot.area)
      const dbItems = dbContents.map(content => makeDbCourseCandidate(content, spot))
      const baseCourse = generateCourse(spot, relatedItems, [...dbItems, ...spotItems])
      const nextCourse = await enrichCourseWithLocalPlaces(baseCourse, spot)

      updateCourse(nextCourse)
      setCongestionInsight(createCongestionInsight({ date, spot, spotItems }))
    } catch (e) {
      setError(getErrorMessage(e, '코스를 생성하지 못했습니다.'))
    } finally {
      setLoading(false)
    }
  }, [date, spot, updateCourse])

  useEffect(() => {
    if (!spot) {
      navigate('/')
      return
    }

    const timer = setTimeout(loadCourse, 0)
    return () => clearTimeout(timer)
  }, [loadCourse, navigate, spot])

  function handleOpenDetail(index) {
    setSelectedCourse(course)
    navigate(`/course-spot/${index}`)
  }

  function handleRemoveCourseItem(index) {
    updateCourse(course.filter((_, itemIndex) => itemIndex !== index))
  }

  function handleMoveCourseItem(index, direction) {
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= course.length) return

    const nextCourse = [...course]
    const [item] = nextCourse.splice(index, 1)
    nextCourse.splice(nextIndex, 0, item)
    updateCourse(nextCourse)
  }

  async function handleSearchPlace(event) {
    event.preventDefault()

    const query = placeQuery.trim()
    if (!query) return

    try {
      setIsPlaceSearching(true)
      setPlaceSearchStatus('장소를 찾고 있어요.')
      const results = await searchPlacesByKeyword(query, {
        ...getSpotSearchCoordinates(spot),
        radius: 5000,
        size: 6,
        label: `코스 추가 장소 검색 실패: ${query}`,
      })

      setPlaceResults(results)
      setPlaceSearchStatus(results.length ? '' : '검색 결과가 없어요. 다른 단어로 찾아보세요.')
    } catch (searchError) {
      setPlaceResults([])
      setPlaceSearchStatus(getErrorMessage(searchError, '장소를 검색하지 못했습니다.'))
    } finally {
      setIsPlaceSearching(false)
    }
  }

  function handleAddPlace(place) {
    const existingNames = new Set(course.map(item => normalizeName(item.rlteTatsNm)).filter(Boolean))
    if (existingNames.has(normalizeName(place.name))) {
      setPlaceSearchStatus('이미 코스에 들어간 장소예요.')
      return
    }

    updateCourse([...course, makeKakaoCourseItem(place, course.length)])
    setPlaceQuery('')
    setPlaceResults([])
    setPlaceSearchStatus(`${place.name}을 코스에 추가했어요.`)
  }

  function handleConfirmCourse() {
    const currentTrip = {
      course,
      spot,
      date,
      startedAt: new Date().toISOString(),
      localPlacesEnriched: hasLocalPlaceItems(course),
    }

    setSelectedCourse(course)
    startTrip(currentTrip)
    navigate('/course-spot/0')
  }

  if (loading) {
    return (
      <CourseLoadingScreen />
    )
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center px-5">
        <p className="text-center text-sm font-bold text-red-400">{error}</p>
      </div>
    )
  }

  return (
    <div className="ot-page overflow-x-hidden pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
      <div className="ot-container">
        <PageBackButton onClick={() => navigate(backTarget.path)} className="mb-4">
          {backTarget.label}
        </PageBackButton>

        <ResultHero
          courseCount={course.length}
          date={date}
          heroUrl={getHeroImageUrl(spot, course)}
          insight={congestionInsight}
          regionName={spot?.area || '경주'}
        />

        <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(340px,0.9fr)] lg:items-start">
          <section className="min-w-0">
            <div className="mb-4 flex flex-col gap-2 border-b border-[#F4E8D9] pb-4 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
              <div className="min-w-0">
                <div className="flex min-w-0 items-center justify-between gap-3">
                  <h1 className="text-[22px] font-black leading-tight text-[#302B29] lg:text-[28px]">오늘의 추천 코스</h1>
                  <span className="shrink-0 rounded-full bg-[#eef6f1] px-3 py-1.5 text-xs font-black text-[#075f5b] lg:hidden">
                    {course.length}곳
                  </span>
                </div>
                <p className="mt-1 text-sm font-bold text-[#6f6259]">
                  라온이 엄선한 {course.length}곳의 여행 순서예요.
                </p>
              </div>
              <div className="flex min-w-[220px] flex-1 flex-col items-stretch gap-2 sm:max-w-[360px] sm:items-end">
                <p className="text-pretty-ko text-xs font-bold leading-relaxed text-[#6f6259] sm:text-right">
                  카카오맵에서 주변 식당·카페를 검색해 코스에 추가할 수 있어요.
                </p>
              </div>
            </div>

            {spot?.auxiliarySpot && <AuxiliarySpotNotice />}

            <CourseEditPanel
              isSearching={isPlaceSearching}
              onAddPlace={handleAddPlace}
              onClearResults={() => {
                setPlaceResults([])
                setPlaceSearchStatus('')
              }}
              onSearch={handleSearchPlace}
              placeQuery={placeQuery}
              results={placeResults}
              setPlaceQuery={setPlaceQuery}
              status={placeSearchStatus}
            />

            <ResultCourseList
              course={course}
              onMoveItem={handleMoveCourseItem}
              onOpenDetail={handleOpenDetail}
              onRemoveItem={handleRemoveCourseItem}
            />

            <RecommendationReasonCard className="lg:hidden" reasons={recommendationReasons} />

            <ShortCourseNotice courseCount={course.length} />
          </section>

          <aside className="min-w-0 space-y-4 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
            {course.length > 0 && (
              <CourseMap
                course={course}
                title="전체 경로 한눈에 보기"
                variant="summary"
                showLegend={false}
                showSpotSummary={false}
                onExpand={() => setIsRouteMapOpen(true)}
              />
            )}
            <RecommendationReasonCard
              className="hidden lg:block"
              layout="stacked"
              reasons={recommendationReasons}
            />
          </aside>
        </div>

        <CourseStartButton show={course.length > 0} onClick={handleConfirmCourse} />
      </div>

      <RouteMapPanel
        open={isRouteMapOpen}
        onClose={() => setIsRouteMapOpen(false)}
        course={course}
        title="추천 코스 자세히 보기"
      />
    </div>
  )
}

function CourseLoadingScreen() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#FFFAF5] px-6">
      <div className="flex max-w-sm flex-col items-center text-center">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-2 rounded-full border-2 border-[#d8eee5]" />
          <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-[#075f5b] motion-safe:animate-spin" />
          <img
            src={raonHappyImage}
            alt=""
            className="relative h-14 w-14 object-contain drop-shadow-[0_10px_14px_rgba(48,43,41,0.14)]"
            loading="eager"
            decoding="async"
          />
        </div>
        <p className="mt-4 text-base font-black text-[#075f5b]">하루 코스를 생성하는 중...</p>
        <p className="mt-2 text-pretty-ko text-sm font-semibold leading-relaxed text-[#6f6259]">
          선택한 장소와 날짜를 바탕으로 여행 순서를 정리하고 있어요.
        </p>
      </div>
    </div>
  )
}

function ResultHero({ courseCount, date, heroUrl, insight, regionName }) {
  const currentRate = insight?.currentRate ?? date?.cnctrRate
  const hasCurrentRate = parseCongestionRate(currentRate) !== null
  const congestionLabel = hasCurrentRate ? getCongestionLabel(currentRate) : ''
  const averageComparison = getAverageComparisonText(insight)

  return (
    <section className="relative overflow-hidden rounded-[var(--radius-panel)] bg-[#075f5b] text-white shadow-[0_12px_28px_rgba(48,43,41,0.10)]">
      {heroUrl && (
        <img
          src={heroUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-[#063f3c]/95 via-[#075f5b]/76 to-[#075f5b]/35" />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#063f3c]/55 to-transparent" />

      <img
        src={raonHappyImage}
        alt="라온이"
        className="pointer-events-none absolute right-3 top-[4.6rem] z-10 w-16 drop-shadow-[0_16px_18px_rgba(0,0,0,0.28)] lg:hidden"
        loading="lazy"
        decoding="async"
      />

      <div className="relative grid gap-3 p-4 sm:p-6 lg:min-h-[220px] lg:grid-cols-[minmax(0,1fr)_minmax(470px,0.92fr)] lg:items-center lg:gap-4 lg:p-6">
        <div className="max-w-xl pr-14 sm:pr-0">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-100">
            {[regionName, formatDateYmd(date?.baseYmd)].filter(Boolean).join(' · ')}
          </p>
          <h2 className="mt-2 text-[28px] font-black leading-tight tracking-normal sm:text-4xl lg:text-[40px]">
            라온이 추천하는 {regionName} 하루 코스
          </h2>
          <MobileHeroSummary
            averageComparison={averageComparison}
            congestionLabel={congestionLabel}
            courseCount={courseCount}
            currentRate={currentRate}
          />
          <p className="text-pretty-ko mt-2 hidden max-w-md text-sm font-bold leading-relaxed text-white/88 lg:block">
            선택한 관광지와 혼잡도를 고려해 걷기 좋은 순서로 준비했어요.
          </p>
        </div>

        <div className="relative hidden grid-cols-[5.75rem_minmax(0,1fr)] items-center gap-3 lg:grid">
          <img
            src={raonHappyImage}
            alt="라온이"
            className="pointer-events-none relative z-10 w-full max-w-[4.25rem] justify-self-center drop-shadow-[0_16px_18px_rgba(0,0,0,0.28)] sm:max-w-32 lg:max-w-28 lg:translate-x-3"
            loading="lazy"
            decoding="async"
          />
          <div className="grid min-w-0 grid-cols-3 gap-1 rounded-2xl border border-white/25 bg-white/94 p-2.5 text-[#302B29] shadow-[0_12px_24px_rgba(0,0,0,0.14)] backdrop-blur sm:gap-1.5 sm:p-3 lg:gap-1.5 lg:p-3 lg:pl-5">
            <HeroSummaryItem label="추천 코스" value={`${courseCount}곳`} />
            <HeroSummaryItem
              label="선택일 혼잡도"
              value={formatCongestionRate(currentRate)}
              badge={congestionLabel}
            />
            {averageComparison && (
              <HeroSummaryItem
                label="평균과 비교"
                value={averageComparison}
                helper={`평균 ${formatCongestionRate(insight.averageRate)}`}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function MobileHeroSummary({ averageComparison, congestionLabel, courseCount, currentRate }) {
  const hasCurrentRate = parseCongestionRate(currentRate) !== null

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-black text-white/94 lg:hidden">
      <span>{courseCount}곳</span>
      <span className="text-white/55">|</span>
      {hasCurrentRate ? (
        <>
          <span>{formatCongestionRate(currentRate)}</span>
          {congestionLabel && (
            <span className="rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] text-red-500">
              {congestionLabel}
            </span>
          )}
          {averageComparison && (
            <>
              <span className="text-white/55">|</span>
              <span>평균보다 {averageComparison}</span>
            </>
          )}
        </>
      ) : (
        <span>혼잡도 정보 없음</span>
      )}
    </div>
  )
}

function HeroSummaryItem({ badge, helper, label, value }) {
  return (
    <div className="min-w-0 border-white/60 px-1 py-1.5 lg:border-b-0 lg:px-3 lg:py-2">
      <p className="truncate text-[10px] font-black text-[#6f6259] lg:text-xs">{label}</p>
      <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1 lg:gap-2">
        <p className="text-[15px] font-black leading-tight text-[#075f5b] sm:text-lg lg:text-xl">{value}</p>
        {badge && (
          <span className="rounded-full bg-red-100 px-1.5 py-0.5 text-[10px] font-black text-red-500 sm:px-2 sm:text-[11px]">
            {badge}
          </span>
        )}
      </div>
      {helper && <p className="mt-0.5 truncate text-[10px] font-bold text-[#8a817a] sm:text-[11px]">{helper}</p>}
    </div>
  )
}

function ShortCourseNotice({ courseCount }) {
  if (courseCount === 0 || courseCount >= 3) return null

  return (
    <div className="mt-4 rounded-2xl border border-[#f4d8a8] bg-[#fff7e9] px-4 py-3 shadow-[0_10px_22px_rgba(48,43,41,0.04)]">
      <p className="text-sm font-black text-amber-800">하루 코스로는 조금 짧아요.</p>
      <p className="text-pretty-ko mt-1 text-xs font-semibold leading-relaxed text-amber-700">
        장소를 하나 더 추가하면 이동 흐름과 기록이 더 자연스러워져요.
      </p>
    </div>
  )
}

function CourseEditPanel({
  isSearching,
  onAddPlace,
  onClearResults,
  onSearch,
  placeQuery,
  results,
  setPlaceQuery,
  status,
}) {
  return (
    <section className="mb-4 rounded-[var(--radius-card)] border border-[#F4E8D9] bg-white/72 px-4 py-4 shadow-[0_8px_18px_rgba(48,43,41,0.04)]">
      <div className="mb-3">
        <p className="text-sm font-black text-[#075f5b]">카카오맵에서 주변 장소 검색</p>
        <p className="text-pretty-ko mt-1 text-xs font-semibold leading-relaxed text-[#6f6259]">
          카카오맵 검색 결과에서 원하는 장소를 코스에 추가하세요.
        </p>
      </div>
      <form onSubmit={onSearch} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
        <label className="min-w-0 flex-1">
          <span className="sr-only">추가할 장소 검색</span>
          <input
            value={placeQuery}
            onChange={event => setPlaceQuery(event.target.value)}
            placeholder="식당, 카페, 장소명을 검색해보세요"
            className="ot-input px-4 py-3"
          />
        </label>
        <button
          type="submit"
          disabled={isSearching || !placeQuery.trim()}
          className="ot-btn ot-btn-primary px-5 py-3 text-sm"
        >
          {isSearching ? '검색 중' : '검색'}
        </button>
      </form>

      {status && <p className="mt-3 text-xs font-bold text-[#8a817a]">{status}</p>}

      {results.length > 0 && (
        <div className="mt-4 rounded-2xl border border-[#F4E8D9] bg-[#FFFAF5]/80 p-2">
          <div className="mb-2 flex items-center justify-between px-2">
            <p className="text-xs font-black text-[#6f6259]">검색 결과 {results.length}곳</p>
            <button
              type="button"
              onClick={onClearResults}
              className="rounded-full px-2 py-1 text-xs font-black text-[#8a817a] hover:bg-white hover:text-[#302B29]"
            >
              닫기
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {results.map(place => (
              <button
                key={place.id || `${place.name}-${place.address}`}
                type="button"
                onClick={() => onAddPlace(place)}
                className="ot-card-interactive px-4 py-3 text-left"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-[#302B29]">{place.name}</p>
                    <p className="mt-1 truncate text-xs font-semibold text-[#8a817a]">
                      {place.categoryName || place.category || '카카오 로컬'}
                    </p>
                    {place.address && (
                      <p className="mt-1 truncate text-xs font-semibold text-[#8a817a]">{place.address}</p>
                    )}
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-700">
                    추가
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

function makeKakaoCourseItem(place, index) {
  return {
    rlteTatsCd: `kakao-custom-${place.id || place.name}`,
    rlteTatsNm: place.name,
    rlteCtgryLclsNm: getKakaoCourseCategory(place),
    rlteCtgryMclsNm: place.categoryName || place.category || '카카오 로컬',
    audioSpot: null,
    experienceContent: null,
    isUserAdded: true,
    source: 'kakao-local',
    address: place.address,
    phone: place.phone,
    placeUrl: place.placeUrl,
    kakaoCategoryName: place.categoryName,
    kakaoCategoryGroupCode: place.categoryGroupCode,
    distance: place.distance,
    lat: place.lat,
    lng: place.lng,
    mapY: place.lat,
    mapX: place.lng,
    timeLabel: getAddedTimeLabel(index),
  }
}

function makeDbCourseCandidate(content, spot) {
  const title = content.title || content.spot_name || content.api_title

  return {
    id: content.id || content.spot_id || title,
    tAtsCd: content.id || content.spot_id || title,
    tAtsNm: title,
    name: title,
    api_title: content.api_title || title,
    rlteTatsCd: content.id || content.spot_id || title,
    rlteTatsNm: title,
    rlteCtgryLclsNm: content.category || '관광지',
    rlteCtgryMclsNm: content.region || spot?.area,
    area: content.region || spot?.area,
    lat: content.lat,
    lng: content.lng,
    mapY: content.lat,
    mapX: content.lng,
    imageUrl: content.image_url || content.thumbnail_url || '',
    thumbnailUrl: content.thumbnail_url || '',
    heroUrl: content.hero_url || '',
    detailImageUrls: content.detail_image_urls || [],
    hasAudio: Boolean(content.has_official_audio || content.audio_url || content.script || content.story || content.tts_script),
    audioSpot: content.odii_tid && content.odii_tlid
      ? { tid: content.odii_tid, tlid: content.odii_tlid, title: content.api_title || title, area: content.region || spot?.area }
      : null,
    experienceContent: content,
  }
}

function getHeroImageUrl(spot = {}, course = []) {
  return spot.heroUrl ||
    spot.hero_url ||
    spot.experienceContent?.hero_url ||
    course.find(item => item.heroUrl || item.hero_url || item.experienceContent?.hero_url)?.heroUrl ||
    course.find(item => item.hero_url || item.experienceContent?.hero_url)?.hero_url ||
    course.find(item => item.experienceContent?.hero_url)?.experienceContent?.hero_url ||
    spot.thumbnailUrl ||
    spot.thumbnail_url ||
    spot.imageUrl ||
    spot.firstimage ||
    ''
}

function getAverageComparisonText(insight) {
  if (!insight) return ''
  if (parseCongestionRate(insight.currentRate) === null || parseCongestionRate(insight.averageRate) === null) return ''

  const diff = Math.round((insight.currentRate - insight.averageRate) * 10) / 10
  if (diff === 0) return '0.0%p'
  return `${diff > 0 ? '+' : ''}${diff.toFixed(1)}%p`
}

function getKakaoCourseCategory(place) {
  if (place.categoryGroupCode === 'FD6') return '식사'
  if (place.categoryGroupCode === 'CE7') return '휴식'
  return '관광지'
}

function getAddedTimeLabel() {
  return '추가'
}

function reorderCourse(course = []) {
  let mealCount = 0

  return course.map((item, index) => ({
    ...item,
    order: index + 1,
    ...getRelabeledCourseItem(item, index, () => {
      mealCount += 1
      return mealCount
    }),
  }))
}

function getRelabeledCourseItem(item, index, getNextMealCount) {
  if (isMealItem(item)) {
    const mealLabel = getNextMealCount() === 1 ? '점심' : '저녁'
    return {
      timeLabel: mealLabel,
      rlteTatsNm: item.isScheduleSlot ? `${mealLabel} 식사` : item.rlteTatsNm,
    }
  }

  if (isRestItem(item)) {
    return {
      timeLabel: '휴식',
      rlteTatsNm: item.isScheduleSlot ? '휴식 / 카페' : item.rlteTatsNm,
    }
  }

  return {
    timeLabel: getTourTimeLabel(index),
  }
}

function getTourTimeLabel(index) {
  if (index === 0) return '오전'
  if (index <= 3) return '오후'
  return '마무리'
}

function getSpotSearchCoordinates(spot = {}) {
  return {
    lat: spot.lat ?? spot.latitude ?? spot.mapY ?? spot.y ?? spot.wgs84Lat ?? spot.experienceContent?.lat,
    lng: spot.lng ?? spot.lon ?? spot.longitude ?? spot.mapX ?? spot.x ?? spot.wgs84Lon ?? spot.experienceContent?.lng,
  }
}

function normalizeName(value = '') {
  return String(value).replace(/\s+/g, '').trim()
}

function getResultBackTarget(spot) {
  if (spot?.source === 'date') {
    return { label: '날짜 다시 찾기', path: '/date-search' }
  }

  if (spot?.source === 'explore') {
    return { label: '지금 탐색으로', path: '/explore' }
  }

  if (spot) {
    return { label: '날짜 다시 선택', path: '/spot-date-select' }
  }

  return { label: '홈으로', path: '/' }
}

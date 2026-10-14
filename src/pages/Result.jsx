import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchPlacesByKeyword } from '../api/kakaoLocalApi'
import { getRelatedSpots, getSpotList } from '../api/tourApi'
import CourseMap, { RouteMapPanel } from '../components/CourseMap'
import { GreenPageHeader } from '../components/layout'
import AuxiliarySpotNotice from '../components/result/AuxiliarySpotNotice'
import CourseStartButton from '../components/result/CourseStartButton'
import RecommendationReasonCard from '../components/result/RecommendationReasonCard'
import ResultCourseList from '../components/result/ResultCourseList'
import { getRecommendationReasons } from '../utils/courseInsights'
import { isMealItem, isRestItem } from '../utils/course'
import { enrichCourseWithLocalPlaces, hasLocalPlaceItems } from '../utils/enrichCourseWithLocalPlaces'
import { generateCourse } from '../utils/generateCourse'
import { useTripStore } from '../stores/tripStore'
import { getErrorMessage } from '../utils/errors'
import { getDateSearchTouristSpotsFromDB, getExperienceContentsByRegionFromDB } from '../utils/experience'
import raonHappyImage from '../assets/characters/raon/happy.webp'

export default function Result() {
  const navigate = useNavigate()
  const spot = useTripStore(state => state.selectedSpot)
  const date = useTripStore(state => state.selectedDate)
  const setSelectedCourse = useTripStore(state => state.setSelectedCourse)
  const startTrip = useTripStore(state => state.startTrip)
  const [course, setCourse] = useState([])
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
      const isDateRecommendation = spot?.source === 'date'
      const [relatedItems, spotItems] = isDateRecommendation
        ? [[], []]
        : await Promise.all([
          getRelatedSpots({ areaCd: spot.areaCd, signguCd: spot.signguCd }),
          getSpotList({ areaCd: spot.areaCd, signguCd: spot.signguCd }),
        ])
      const dbContents = isDateRecommendation
        ? await getDateSearchTouristSpotsFromDB(spot.area)
        : await getExperienceContentsByRegionFromDB(spot.area)
      const dbItems = dbContents.map(content => makeDbCourseCandidate(content, spot))
      const courseCandidates = isDateRecommendation ? dbItems : [...dbItems, ...spotItems]
      const baseCourse = generateCourse(spot, relatedItems, courseCandidates)
      const nextCourse = await enrichCourseWithLocalPlaces(baseCourse, spot)

      updateCourse(nextCourse)
    } catch (e) {
      setError(getErrorMessage(e, '코스를 생성하지 못했습니다.'))
    } finally {
      setLoading(false)
    }
  }, [spot, updateCourse])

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

  function handleReorderCourseItem(fromIndex, toIndex) {
    if (fromIndex === toIndex) return
    if (fromIndex < 0 || toIndex < 0 || fromIndex >= course.length || toIndex >= course.length) return

    const nextCourse = [...course]
    const [item] = nextCourse.splice(fromIndex, 1)
    nextCourse.splice(toIndex, 0, item)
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
    if (course.some(item => isSamePlace(item, place))) {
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

        <ResultTopHeader
          backLabel={backTarget.label}
          onBack={() => navigate(backTarget.path)}
        />

        <div className="mt-5 grid gap-5 lg:mt-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(340px,0.9fr)] lg:items-start">
          <section className="min-w-0">
            <div className="mb-3 flex items-center justify-between gap-3 lg:mb-4">
              <div className="min-w-0">
                <h1 className="text-[22px] font-black leading-tight text-[#302B29] lg:text-[28px]">오늘의 추천 코스</h1>
              </div>
              <span className="shrink-0 rounded-full bg-[#eef6f1] px-3 py-1.5 text-xs font-black text-[#075f5b]">
                {course.length}곳
              </span>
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
              onReorderItem={handleReorderCourseItem}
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

function ResultTopHeader({ backLabel, onBack }) {
  return (
    <GreenPageHeader
      title="라온이 추천하는 경주 하루 코스"
      description="선택한 관광지를 중심으로 하루 코스를 준비했어요."
      backLabel={backLabel}
      onBack={onBack}
    />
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
  let hasPassedLunch = false

  return course.map((item, index) => ({
    ...item,
    order: index + 1,
    ...getRelabeledCourseItem(item, () => {
      mealCount += 1
      if (mealCount === 1) hasPassedLunch = true
      return mealCount
    }, () => hasPassedLunch),
  }))
}

function getRelabeledCourseItem(item, getNextMealCount, hasPassedLunch) {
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
    timeLabel: hasPassedLunch() ? '오후' : '오전',
  }
}

function getSpotSearchCoordinates(spot = {}) {
  return {
    lat: spot.lat ?? spot.latitude ?? spot.mapY ?? spot.y ?? spot.wgs84Lat ?? spot.experienceContent?.lat,
    lng: spot.lng ?? spot.lon ?? spot.longitude ?? spot.mapX ?? spot.x ?? spot.wgs84Lon ?? spot.experienceContent?.lng,
  }
}

function isSamePlace(item = {}, place = {}) {
  const itemIds = getPlaceIds(item)
  const placeIds = getPlaceIds(place)
  if (itemIds.length > 0 && placeIds.length > 0 && itemIds.some(id => placeIds.includes(id))) return true

  const itemName = normalizeName(item.rlteTatsNm || item.name || item.title)
  const placeName = normalizeName(place.name || place.rlteTatsNm || place.title)
  if (!itemName || itemName !== placeName) return false

  const itemCoords = getSpotSearchCoordinates(item)
  const placeCoords = getSpotSearchCoordinates(place)
  return hasSameCoordinates(itemCoords, placeCoords)
}

function getPlaceIds(value = {}) {
  return [
    value.id,
    value.placeId,
    value.kakaoId,
    value.rlteTatsCd,
    value.tAtsCd,
    value.spot_id,
  ]
    .filter(Boolean)
    .map(id => String(id).replace(/^kakao-custom-/, ''))
}

function hasSameCoordinates(a = {}, b = {}) {
  const latA = Number(a.lat)
  const lngA = Number(a.lng)
  const latB = Number(b.lat)
  const lngB = Number(b.lng)
  if (![latA, lngA, latB, lngB].every(Number.isFinite)) return false

  return Math.abs(latA - latB) < 0.0001 && Math.abs(lngA - lngB) < 0.0001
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

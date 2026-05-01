import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { findAudioSpot } from '../api/audioSpots'
import { getRelatedSpots, getSpotList } from '../api/tourApi'
import { formatDateYmd, getCongestionColor, getCongestionLabel } from '../utils/congestion'
import { readSession, removeSession, writeSession } from '../utils/session'

const CATEGORY_LABELS = {
  관광지: '관광',
  식사: '식사',
  휴식: '휴식',
  음식: '음식',
  숙박: '숙박',
  auxiliary: '선택 관광지',
}

export default function Result() {
  const navigate = useNavigate()
  const [spot] = useState(() => readSession('selectedSpot'))
  const [date] = useState(() => readSession('selectedDate'))
  const [course, setCourse] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isStarted, setIsStarted] = useState(() => {
    const initialKey = makeCourseProgressKey(readSession('selectedSpot'), readSession('selectedDate'))
    return hasCourseProgress(initialKey)
  })
  const [completedByCourse, setCompletedByCourse] = useState(() => {
    const initialKey = makeCourseProgressKey(readSession('selectedSpot'), readSession('selectedDate'))
    return { [initialKey]: readCourseProgress(initialKey) }
  })

  const progressKey = useMemo(() => makeCourseProgressKey(spot, date), [date, spot])
  const completedItems = completedByCourse[progressKey] || readCourseProgress(progressKey)
  const completedCount = course.filter(item => completedItems[getCourseItemId(item)]).length
  const progressPercent = course.length ? Math.round((completedCount / course.length) * 100) : 0
  const courseStory = getCourseStory(spot)

  const loadCourse = useCallback(async () => {
    try {
      const relatedItems = await getRelatedSpots({ areaCd: spot.areaCd, signguCd: spot.signguCd })
      let nextCourse = createDayCourse(relatedItems, spot)

      if (nextCourse.length < 4) {
        const spotItems = await getSpotList({ areaCd: spot.areaCd, signguCd: spot.signguCd })
        const fallbackItems = toRelatedTourItems(spotItems)
        nextCourse = createDayCourse([...relatedItems, ...fallbackItems], spot)
      }

      setCourse(nextCourse)
      writeSession('selectedCourse', nextCourse)
      setIsStarted(hasCourseProgress(progressKey))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [progressKey, spot])

  useEffect(() => {
    if (!spot) {
      navigate('/')
      return
    }

    const timer = setTimeout(loadCourse, 0)
    return () => clearTimeout(timer)
  }, [loadCourse, navigate, spot])

  function toggleComplete(item) {
    const itemId = getCourseItemId(item)
    setCompletedByCourse(prev => {
      const currentProgress = prev[progressKey] || readCourseProgress(progressKey)
      const nextCourseProgress = {
        ...currentProgress,
        [itemId]: !currentProgress[itemId],
      }
      const next = { ...prev, [progressKey]: nextCourseProgress }
      writeCourseProgress(progressKey, nextCourseProgress)
      return next
    })
  }

  function handleStartCourse() {
    setIsStarted(true)
  }

  function handleResetJourney() {
    removeSession('selectedSpot')
    removeSession('selectedDate')
    removeSession('selectedRegion')
    removeSession('selectedCourse')
    localStorage.removeItem(progressKey)
    navigate('/region-select')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-400">하루 코스를 생성하는 중...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen px-5">
        <p className="text-red-400 text-center">{error}</p>
      </div>
    )
  }

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <button onClick={() => navigate(-1)} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">{spot?.name}</h1>
        <p className="text-emerald-200 text-sm mt-1">{spot?.area}</p>
      </div>

      <div className="px-5 mt-5">
        <section className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 mb-4">
          <p className="text-xs text-emerald-600 font-semibold">오늘의 여행 이야기</p>
          <h2 className="text-xl font-bold text-emerald-900 mt-1">{courseStory.title}</h2>
          <p className="text-sm text-emerald-700 mt-2">{courseStory.body}</p>
          {!isStarted && (
            <button
              onClick={handleStartCourse}
              className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold text-sm mt-4"
            >
              🎧 이 코스를 따라 여행 시작하기
            </button>
          )}
        </section>

        <button
          onClick={handleResetJourney}
          className="w-full bg-white border border-gray-200 text-gray-500 py-3 rounded-xl font-semibold text-sm mb-4"
        >
          새 여정 만들기
        </button>

        {date && (
          <div className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
            <p className="text-xs text-gray-400 mb-2">방문 정보</p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-bold text-gray-800">{formatDateYmd(date.baseYmd)}</p>
                <p className="text-sm text-gray-500 mt-0.5">{spot?.area} · {spot?.name}</p>
              </div>
              {date.cnctrRate !== undefined && (
                <div className={`px-3 py-2 rounded-xl text-sm font-bold ${getCongestionColor(date.cnctrRate)}`}>
                  <p>{getCongestionLabel(date.cnctrRate)}</p>
                  <p className="text-xs">{date.cnctrRate}%</p>
                </div>
              )}
            </div>
          </div>
        )}

        {isStarted && (
          <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-gray-800">코스 진행률</p>
              <p className="text-sm font-semibold text-emerald-600">
                {completedCount} / {course.length} 완료 ({progressPercent}%)
              </p>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-600 transition-all" style={{ width: `${progressPercent}%` }} />
            </div>
          </section>
        )}

        <h2 className="text-sm font-semibold text-gray-500 mb-4">
          {isStarted ? '체험형 하루 코스' : '오늘의 코스 미리보기'}
        </h2>
        {course.length === 0 ? (
          <p className="text-center text-gray-400 mt-10">코스 데이터를 찾지 못했습니다.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {course.map((item, idx) => {
              const itemId = getCourseItemId(item)
              const isComplete = !!completedItems[itemId]
              const details = createCourseItemSummary(item)

              return (
                <CourseItem
                  key={itemId}
                  item={item}
                  idx={idx}
                  total={course.length}
                  isStarted={isStarted}
                  isComplete={isComplete}
                  summary={details.summary}
                  onToggleComplete={() => toggleComplete(item)}
                  onOpen={() => navigate(`/course-spot/${idx}`)}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function CourseItem({ item, idx, total, isStarted, isComplete, summary, onToggleComplete, onOpen }) {
  return (
    <div className="flex gap-3 items-start">
      <div className="flex flex-col items-center">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
          isStarted && isComplete ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-600 text-white'
        }`}>
          {isStarted && isComplete ? '✓' : item.order}
        </div>
        {idx < total - 1 && <div className="w-0.5 h-full min-h-8 bg-emerald-200 mt-1" />}
      </div>

      <button
        type="button"
        onClick={onOpen}
        className={`flex-1 bg-white border rounded-2xl px-4 py-3 shadow-sm mb-2 text-left transition-opacity ${
          isStarted && isComplete ? 'border-emerald-100 opacity-70' : 'border-gray-100'
        }`}
      >
        <div className="flex items-start gap-3">
          {isStarted && (
            <span
              onClick={event => {
                event.stopPropagation()
                onToggleComplete()
              }}
              className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center text-xs font-bold shrink-0 ${
                isComplete ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-gray-300 text-transparent'
              }`}
            >
              ✓
            </span>
          )}
          <div className="flex-1">
            <span className="text-xs text-gray-400">
              {CATEGORY_LABELS[item.rlteCtgryLclsNm] || item.rlteCtgryLclsNm}
              {item.rlteCtgryMclsNm ? ` · ${item.rlteCtgryMclsNm}` : ''}
            </span>
            <p className="font-semibold text-gray-800 mt-0.5">{item.rlteTatsNm}</p>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">{summary}</p>
          </div>
          <span className="text-gray-300 text-xl shrink-0">›</span>
        </div>
      </button>
    </div>
  )
}

function createDayCourse(items, selectedSpot) {
  const selected = makeSelectedItem(selectedSpot)
  const selectedNames = new Set([selected?.rlteTatsNm].filter(Boolean))
  const tourSpots = pickTourSpots(items, selectedSpot, selectedNames)
  tourSpots.forEach(item => selectedNames.add(item.rlteTatsNm))

  const foods = pickCategoryItems(items, selectedNames, isFood, () => makeScheduleItem('meal', '점심 식사', '식사', selectedSpot.area))
  foods.forEach(item => selectedNames.add(item.rlteTatsNm))

  const rests = pickCategoryItems(items, selectedNames, isRest, () => makeScheduleItem('rest', '휴식 / 카페', '휴식', selectedSpot.area))

  return uniqueCourseItems([selected, foods[0], tourSpots[0], rests[0], tourSpots[1]])
    .slice(0, 6)
    .map((item, idx) => ({ ...item, order: idx + 1 }))
}

function pickCategoryItems(items, selectedNames, predicate, fallbackFactory) {
  const picked = uniqueByName(items.filter(predicate))
    .filter(item => !selectedNames.has(item.rlteTatsNm))
    .slice(0, 1)

  return picked.length ? picked : [fallbackFactory()]
}

function pickTourSpots(items, selectedSpot, selectedNames) {
  const excludedNames = new Set([
    ...selectedNames,
    selectedSpot?.name,
    selectedSpot?.auxiliarySpot?.name,
  ].filter(Boolean))

  const tourItems = uniqueByName(items.filter(isTour))
  const audioTours = tourItems
    .filter(item => findAudioSpot(item.rlteTatsNm))
    .filter(item => !excludedNames.has(item.rlteTatsNm))

  const otherTours = tourItems
    .filter(item => !findAudioSpot(item.rlteTatsNm))
    .filter(item => !excludedNames.has(item.rlteTatsNm))

  const fallbackPlaces = uniqueByName(items)
    .filter(item => item.rlteTatsNm)
    .filter(item => !excludedNames.has(item.rlteTatsNm))
    .filter(item => !audioTours.some(tour => tour.rlteTatsNm === item.rlteTatsNm))
    .filter(item => !otherTours.some(tour => tour.rlteTatsNm === item.rlteTatsNm))

  return [...audioTours, ...otherTours, ...fallbackPlaces].slice(0, 3)
}

function toRelatedTourItems(items) {
  return uniqueByName(items).map(item => ({
    rlteTatsCd: item.tAtsCd || item.tAtsNm,
    rlteTatsNm: item.tAtsNm,
    rlteCtgryLclsNm: '관광지',
    rlteCtgryMclsNm: item.areaNm || item.signguNm || '지역 관광지',
  }))
}

function uniqueByName(items) {
  return [...new Map(items.filter(item => item.rlteTatsNm || item.tAtsNm).map(item => [item.rlteTatsNm || item.tAtsNm, normalizeItem(item)])).values()]
}

function uniqueCourseItems(items) {
  const seen = new Set()
  return items.filter(item => {
    const name = item?.rlteTatsNm
    if (!name || seen.has(name)) return false
    seen.add(name)
    return true
  })
}

function normalizeItem(item) {
  if (item.rlteTatsNm) return item
  return {
    ...item,
    rlteTatsCd: item.tAtsCd || item.tAtsNm,
    rlteTatsNm: item.tAtsNm,
    rlteCtgryLclsNm: '관광지',
    rlteCtgryMclsNm: item.areaNm || item.signguNm || '지역 관광지',
  }
}

function isTour(item) {
  const category = `${item.rlteCtgryLclsNm || ''} ${item.rlteCtgryMclsNm || ''}`
  return category.includes('관광') || category.includes('명소') || category.includes('문화')
}

function isFood(item) {
  const category = `${item.rlteCtgryLclsNm || ''} ${item.rlteCtgryMclsNm || ''}`
  const name = item.rlteTatsNm || ''
  return (
    category.includes('음식') ||
    category.includes('식음') ||
    category.includes('식당') ||
    category.includes('맛집') ||
    name.includes('식당') ||
    name.includes('맛집') ||
    name.includes('카페') ||
    name.includes('커피') ||
    name.includes('한우') ||
    name.includes('막국수') ||
    name.includes('국밥')
  )
}

function isRest(item) {
  const category = `${item.rlteCtgryLclsNm || ''} ${item.rlteCtgryMclsNm || ''}`
  const name = item.rlteTatsNm || ''
  return (
    category.includes('카페') ||
    category.includes('휴식') ||
    name.includes('카페') ||
    name.includes('커피') ||
    name.includes('찻집') ||
    name.includes('휴게')
  )
}

function makeSelectedItem(selectedSpot) {
  const auxiliary = selectedSpot?.auxiliarySpot
  const name = auxiliary?.name || selectedSpot?.name
  if (!name) return null

  return {
    rlteTatsCd: `selected-${name}`,
    rlteTatsNm: name,
    rlteCtgryLclsNm: auxiliary ? 'auxiliary' : '관광지',
    rlteCtgryMclsNm: auxiliary?.area || selectedSpot.area,
  }
}

function makeScheduleItem(id, name, category, area) {
  return {
    rlteTatsCd: `schedule-${id}`,
    rlteTatsNm: name,
    rlteCtgryLclsNm: category,
    rlteCtgryMclsNm: area,
    isScheduleSlot: true,
  }
}

function createCourseItemSummary(item) {
  if (isMealItem(item)) {
    return { summary: '여행 중 잠시 쉬어가며 지역의 분위기를 느끼는 식사 시간입니다.' }
  }

  if (isRestItem(item)) {
    return { summary: '다음 장소로 이동하기 전 속도를 늦추고 여행을 정리하는 시간입니다.' }
  }

  return { summary: `${item.rlteTatsNm}에서 지역의 풍경과 분위기를 직접 감각해보는 시간입니다.` }
}

function getCourseStory(spot) {
  const region = spot?.area || ''
  const name = spot?.name || '오늘의 여행'

  if (region.includes('경주') || name.includes('불국사')) {
    return {
      title: '신라의 시간을 따라 걷는 하루',
      body: `${name}에서 출발해 오래된 시간과 오늘의 풍경을 함께 따라갑니다.`,
    }
  }

  if (region.includes('안동')) {
    return {
      title: '전통과 물길을 따라 걷는 하루',
      body: `${name}을 중심으로 안동의 결이 남아 있는 장소들을 차분히 이어갑니다.`,
    }
  }

  if (region.includes('청송')) {
    return {
      title: '숲과 물안개를 따라 걷는 하루',
      body: `${name}에서 시작해 청송의 숲, 물, 고요한 풍경을 천천히 만납니다.`,
    }
  }

  if (region.includes('구미')) {
    return {
      title: '로컬처럼 쉬어가는 하루',
      body: `${name}을 중심으로 구미의 일상적인 풍경과 쉬어가는 시간을 엮었습니다.`,
    }
  }

  return {
    title: `${name}에서 시작하는 하루`,
    body: '선택한 장소를 중심으로 주변 관광지와 휴식 시간을 자연스럽게 이어갑니다.',
  }
}

function getCourseItemId(item) {
  return item.rlteTatsCd || `${item.order}-${item.rlteTatsNm}`
}

function makeCourseProgressKey(spot, date) {
  return `courseProgress:${spot?.name || 'unknown'}:${date?.baseYmd || 'no-date'}`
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

function hasCourseProgress(key) {
  return Object.values(readCourseProgress(key)).some(Boolean)
}

function isMealItem(item) {
  return item.rlteCtgryLclsNm === '식사' || item.rlteCtgryLclsNm === '음식'
}

function isRestItem(item) {
  return item.rlteCtgryLclsNm === '휴식'
}

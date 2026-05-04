// 코스 결과
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { findAudioSpot } from '../api/audioSpots'
import { getRelatedSpots, getSpotList } from '../api/tourApi'
import { formatDateYmd, getCongestionColor, getCongestionLabel } from '../utils/congestion'
import { readSession, writeSession } from '../utils/session'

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

  const progressKey = useMemo(
    () => `courseProgress:${spot?.name || 'unknown'}:${date?.baseYmd || 'no-date'}`,
    [date?.baseYmd, spot?.name]
  )
  const [completedItems, setCompletedItems] = useState(() => readCourseProgress(progressKey))
  const completedCount = course.filter(item => completedItems[getCourseItemId(item)]).length
  const progressPercent = course.length ? Math.round((completedCount / course.length) * 100) : 0
  const recommendationReasons = useMemo(
    () => getRecommendationReasons({ course, date, spot }),
    [course, date, spot]
  )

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
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [spot])

  useEffect(() => {
    if (!spot) {
      navigate('/')
      return
    }

    const timer = setTimeout(loadCourse, 0)
    return () => clearTimeout(timer)
  }, [loadCourse, navigate, spot])

  function handleToggleComplete(item) {
    const itemId = getCourseItemId(item)
    setCompletedItems(prev => {
      const next = { ...prev, [itemId]: !prev[itemId] }
      writeCourseProgress(progressKey, next)
      return next
    })
  }

  function handleOpenDetail(index) {
    writeSession('selectedCourse', course)
    navigate(`/course-spot/${index}`)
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
        <button onClick={() => navigate('/')} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">{spot?.name}</h1>
        <p className="text-emerald-200 text-sm mt-1">{spot?.area}</p>
      </div>

      <div className="px-5 mt-5">
        {spot?.auxiliarySpot && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 mb-4">
            <p className="text-sm font-semibold text-amber-800">
              선택한 관광지는 보조 방문지로 포함했어요.
            </p>
            <p className="text-xs text-amber-700 mt-1">
              코스는 연관 관광지 API를 기반으로 구성하고, 부족한 경우 같은 지역 관광지로 보충합니다.
            </p>
          </div>
        )}

        {date && (
          <div className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-5">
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

        <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-5">
          <p className="text-xs text-gray-400 mb-2">오늘의 추천 이유</p>
          <h2 className="text-lg font-bold text-gray-800">데이터로 고른 하루 코스예요.</h2>
          <div className="grid grid-cols-1 gap-2 mt-4">
            {recommendationReasons.map(reason => (
              <div key={reason.title} className="flex items-start gap-3 bg-gray-50 rounded-xl px-4 py-3">
                <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${reason.dotClass}`} />
                <div>
                  <p className="text-sm font-semibold text-gray-800">{reason.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{reason.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-gray-400">코스 진행률</p>
              <p className="text-lg font-bold text-gray-800">
                {completedCount} / {course.length} 완료 ({progressPercent}%)
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
              체크리스트
            </span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </section>

        <h2 className="text-sm font-semibold text-gray-500 mb-4">추천 하루 코스</h2>
        {course.length === 0 ? (
          <p className="text-center text-gray-400 mt-10">
            코스 데이터를 찾지 못했습니다.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {course.map((item, idx) => {
              const hasAudio = !!findAudioSpot(item.rlteTatsNm)
              const itemId = getCourseItemId(item)
              const isCompleted = !!completedItems[itemId]
              const reasonBadges = getCourseItemReasonBadges(item, { hasAudio })

              return (
                <div key={item.rlteTatsCd || `${item.rlteTatsNm}-${idx}`} className="flex gap-3 items-start">
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => handleToggleComplete(item)}
                      aria-label={`${item.rlteTatsNm} 완료 여부 변경`}
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-colors ${
                        isCompleted ? 'bg-emerald-600 text-white' : 'bg-white border border-emerald-200 text-emerald-600'
                      }`}
                    >
                      {isCompleted ? '✓' : item.order}
                    </button>
                    {idx < course.length - 1 && <div className="w-0.5 h-6 bg-emerald-200 mt-1" />}
                  </div>

                  <button
                    onClick={() => handleOpenDetail(idx)}
                    className={`flex-1 bg-white border rounded-2xl px-4 py-3 shadow-sm mb-2 text-left transition-colors ${
                      isCompleted ? 'border-emerald-100 opacity-70' : 'border-gray-100 active:bg-emerald-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-gray-400">
                          {CATEGORY_LABELS[item.rlteCtgryLclsNm] || item.rlteCtgryLclsNm}
                          {item.rlteCtgryMclsNm ? ` · ${item.rlteCtgryMclsNm}` : ''}
                        </span>
                        <p className={`font-semibold mt-0.5 ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                          {item.rlteTatsNm}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {reasonBadges.map(badge => (
                            <span
                              key={badge.label}
                              className={`text-xs px-2 py-1 rounded-full font-medium ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          눌러서 공식 오디오와 DB 체험 해설을 확인하세요.
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        {hasAudio && (
                          <span className="text-xs bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-lg font-medium">
                            공식 오디오
                          </span>
                        )}
                        {isCompleted && (
                          <span className="text-xs text-emerald-600 font-semibold">완료</span>
                        )}
                      </div>
                    </div>
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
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

  return [selected, foods[0], tourSpots[0], rests[0], tourSpots[1]]
    .filter(Boolean)
    .slice(0, 6)
    .map((item, idx) => ({ ...item, order: idx + 1 }))
}

function getRecommendationReasons({ course, date, spot }) {
  const audioCount = course.filter(item => findAudioSpot(item.rlteTatsNm)).length
  const courseCount = course.length
  const hasDateCongestion = date?.cnctrRate !== undefined
  const spotName = spot?.name || '선택한 관광지'
  const formattedDate = formatDateYmd(date?.baseYmd)
  const reasons = [
    hasDateCongestion
      ? getCongestionReason({ date, formattedDate, spotName })
      : {
          title: `${spotName}을 중심으로 하루를 시작해요`,
          description: '선택한 관광지를 첫 장면으로 두고, 주변에서 이어가기 좋은 장소를 함께 묶었습니다.',
          dotClass: 'bg-emerald-500',
        },
    {
      title: `${spotName}과 함께 방문하기 좋은 주변 장소를 연결했어요`,
      description: '실제 연관 관광지 데이터를 기준으로 가까운 방문지를 포함해 이동 부담을 줄였습니다.',
      dotClass: 'bg-sky-500',
    },
    getAudioReason({ audioCount, courseCount }),
  ]

  if (spot?.auxiliarySpot) {
    reasons.push({
      title: `${spot.auxiliarySpot.name}도 여정 안에 담았어요`,
      description: '오디오 해설을 들을 수 있는 중심 코스를 유지하면서, 직접 고른 관광지도 함께 들를 수 있게 구성했습니다.',
      dotClass: 'bg-amber-500',
    })
  }

  return reasons
}

function getCongestionReason({ date, formattedDate, spotName }) {
  const rate = Number(date.cnctrRate)

  if (rate <= 30) {
    return {
      title: `오늘 ${spotName}은 여유로운 편이에요`,
      description: `${formattedDate} 기준 혼잡도는 ${rate}%로 낮은 수준입니다. 여유로운 여행에 적합해요.`,
      dotClass: 'bg-emerald-500',
    }
  }

  if (rate <= 60) {
    return {
      title: `오늘 ${spotName}은 무난하게 둘러보기 좋아요`,
      description: `${formattedDate} 기준 혼잡도는 ${rate}%로 보통 수준입니다. 크게 부담 없이 방문하기 좋은 날이에요.`,
      dotClass: 'bg-emerald-500',
    }
  }

  return {
    title: `오늘 ${spotName}은 조금 붐빌 수 있어요`,
    description: `${formattedDate} 기준 혼잡도는 ${rate}%로 높은 수준입니다. 오래 머무르기보다 핵심 장소 중심의 짧은 일정으로 추천했어요.`,
    dotClass: 'bg-emerald-500',
  }
}

function getAudioReason({ audioCount, courseCount }) {
  if (audioCount >= 3) {
    return {
      title: '오디오 해설 중심으로 코스를 구성했어요',
      description: `현재 코스 ${courseCount}곳 중 ${audioCount}곳에서 공식 오디오 해설을 들을 수 있습니다.`,
      dotClass: 'bg-violet-500',
    }
  }

  if (audioCount > 0) {
    return {
      title: '일부 장소에서 오디오 해설을 들을 수 있어요',
      description: `현재 코스 ${courseCount}곳 중 ${audioCount}곳에서 공식 오디오 해설을 들을 수 있습니다.`,
      dotClass: 'bg-violet-500',
    }
  }

  return {
    title: '오디오보다는 이동 동선을 중심으로 구성했어요',
    description: `현재 코스 ${courseCount}곳에서는 공식 오디오보다 주변 방문 흐름과 쉬어가는 순서를 우선했습니다.`,
    dotClass: 'bg-violet-500',
  }
}

function getCourseItemReasonBadges(item, { hasAudio }) {
  const badges = []

  if (hasAudio) {
    badges.push({ label: '공식 오디오', className: 'bg-emerald-50 text-emerald-600' })
  }

  if (item.experienceContent) {
    badges.push({ label: '체험 콘텐츠', className: 'bg-teal-50 text-teal-600' })
  }

  if (item.rlteCtgryLclsNm === 'auxiliary') {
    badges.push({ label: '선택 관광지', className: 'bg-amber-50 text-amber-600' })
  } else if (isMealItemLike(item)) {
    badges.push({ label: '식사 구간', className: 'bg-orange-50 text-orange-600' })
  } else if (isRestItemLike(item)) {
    badges.push({ label: '휴식 구간', className: 'bg-sky-50 text-sky-600' })
  } else {
    badges.push({ label: '연관 관광지', className: 'bg-gray-100 text-gray-500' })
  }

  return badges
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
    ...item,
    rlteTatsCd: item.tAtsCd || item.tAtsNm,
    rlteTatsNm: item.tAtsNm,
    rlteCtgryLclsNm: '관광지',
    rlteCtgryMclsNm: item.areaNm || item.signguNm || '지역 관광지',
  }))
}

function uniqueByName(items) {
  return [...new Map(items.filter(item => item.rlteTatsNm || item.tAtsNm).map(item => [item.rlteTatsNm || item.tAtsNm, normalizeItem(item)])).values()]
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

function isMealItemLike(item) {
  return item?.rlteCtgryLclsNm === '식사' || item?.rlteCtgryLclsNm === '음식'
}

function isRestItemLike(item) {
  return item?.rlteCtgryLclsNm === '휴식'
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
    audioSpot: selectedSpot.audioSpot || findAudioSpot(name),
    experienceContent: selectedSpot.experienceContent || null,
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

function getCourseItemId(item) {
  return item.rlteTatsCd || `${item.order}-${item.rlteTatsNm}`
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

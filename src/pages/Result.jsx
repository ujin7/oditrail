// 코스 결과
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { findAudioSpot } from '../api/audioSpots'
import { getRelatedSpots, getSpotList } from '../api/tourApi'
import { formatDateYmd, getCongestionColor, getCongestionLabel } from '../utils/congestion'
import { getCourseCategoryLabel, isMealItem, isRestItem } from '../utils/course'
import { createCongestionInsight, getRecommendationReasons } from '../utils/courseInsights'
import { readSession, writeSession } from '../utils/session'

export default function Result() {
  const navigate = useNavigate()
  const [spot] = useState(() => readSession('selectedSpot'))
  const [date] = useState(() => readSession('selectedDate'))
  const [course, setCourse] = useState([])
  const [congestionInsight, setCongestionInsight] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const recommendationReasons = useMemo(
    () => getRecommendationReasons({ course, date, spot }),
    [course, date, spot]
  )

  const loadCourse = useCallback(async () => {
    try {
      const [relatedItems, spotItems] = await Promise.all([
        getRelatedSpots({ areaCd: spot.areaCd, signguCd: spot.signguCd }),
        getSpotList({ areaCd: spot.areaCd, signguCd: spot.signguCd }),
      ])
      let nextCourse = createDayCourse(relatedItems, spot)

      if (nextCourse.length < 4) {
        const fallbackItems = toRelatedTourItems(spotItems)
        nextCourse = createDayCourse([...relatedItems, ...fallbackItems], spot)
      }

      setCourse(nextCourse)
      setCongestionInsight(createCongestionInsight({ date, spot, spotItems }))
      writeSession('selectedCourse', nextCourse)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [date, spot])

  useEffect(() => {
    if (!spot) {
      navigate('/')
      return
    }

    const timer = setTimeout(loadCourse, 0)
    return () => clearTimeout(timer)
  }, [loadCourse, navigate, spot])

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

        {congestionInsight && (
          <section className="bg-emerald-50 border border-emerald-100 rounded-2xl px-5 py-4 mb-5">
            <p className="text-xs text-emerald-600 font-semibold mb-2">혼잡도 절약 효과</p>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-emerald-900">{congestionInsight.title}</h2>
                <p className="text-sm text-emerald-700 mt-2 leading-relaxed">{congestionInsight.description}</p>
              </div>
              <div className="bg-white text-emerald-700 px-3 py-2 rounded-xl text-right shrink-0">
                <p className="text-lg font-bold">{congestionInsight.currentRate}%</p>
                <p className="text-xs font-semibold">{getCongestionLabel(congestionInsight.currentRate)}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              <div className="bg-white/80 rounded-xl px-3 py-2">
                <p className="text-xs text-emerald-500">평균 혼잡도</p>
                <p className="text-sm font-bold text-emerald-900">{congestionInsight.averageRate}%</p>
              </div>
              <div className="bg-white/80 rounded-xl px-3 py-2">
                <p className="text-xs text-emerald-500">선택 날짜</p>
                <p className="text-sm font-bold text-emerald-900">{formatDateYmd(date?.baseYmd)}</p>
              </div>
            </div>
          </section>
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

        {course.length > 0 && (
          <button
            onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
            className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base mb-5 shadow-sm"
          >
            코스 장소 살펴보기
          </button>
        )}

        <h2 className="text-sm font-semibold text-gray-500 mb-4">추천 하루 코스</h2>
        {course.length === 0 ? (
          <p className="text-center text-gray-400 mt-10">
            코스 데이터를 찾지 못했습니다.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {course.map((item, idx) => {
              const hasAudio = !!findAudioSpot(item.rlteTatsNm)
              const reasonBadges = getCourseItemReasonBadges(item, { hasAudio })

              return (
                <div key={item.rlteTatsCd || `${item.rlteTatsNm}-${idx}`} className="flex gap-3 items-start">
                  <div className="flex flex-col items-center">
                    <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 bg-white border border-emerald-200 text-emerald-600">
                      {item.order}
                    </span>
                    {idx < course.length - 1 && <div className="w-0.5 h-6 bg-emerald-200 mt-1" />}
                  </div>

                  <button
                    onClick={() => handleOpenDetail(idx)}
                    className="flex-1 bg-white border border-gray-100 rounded-2xl px-4 py-3 shadow-sm mb-2 text-left active:bg-emerald-50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-gray-400">
                          {getCourseCategoryLabel(item.rlteCtgryLclsNm)}
                          {item.rlteCtgryMclsNm ? ` · ${item.rlteCtgryMclsNm}` : ''}
                        </span>
                        <p className="font-semibold mt-0.5 text-gray-800">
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
  } else if (isMealItem(item)) {
    badges.push({ label: '식사 구간', className: 'bg-orange-50 text-orange-600' })
  } else if (isRestItem(item)) {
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

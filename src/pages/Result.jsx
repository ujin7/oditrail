// 코스 결과
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { findPlayableAudioSpot } from '../api/audioSpots'
import { getRelatedSpots, getSpotList } from '../api/tourApi'
import CourseMap from '../components/CourseMap'
import { formatDateYmd, getCongestionColor, getCongestionLabel } from '../utils/congestion'
import { getCourseCategoryLabel, isMealItem, isRestItem } from '../utils/course'
import { createCongestionInsight, getRecommendationReasons } from '../utils/courseInsights'
import { enrichCourseWithLocalPlaces, hasLocalPlaceItems } from '../utils/enrichCourseWithLocalPlaces'
import { generateCourse } from '../utils/generateCourse'
import { useTripStore } from '../stores/tripStore'
import { getErrorMessage } from '../utils/errors'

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
      const baseCourse = generateCourse(spot, relatedItems, spotItems)
      const nextCourse = await enrichCourseWithLocalPlaces(baseCourse, spot)

      setCourse(nextCourse)
      setCongestionInsight(createCongestionInsight({ date, spot, spotItems }))
      setSelectedCourse(nextCourse)
    } catch (e) {
      setError(getErrorMessage(e, '코스를 생성하지 못했습니다.'))
    } finally {
      setLoading(false)
    }
  }, [date, setSelectedCourse, spot])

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
          <div className="mb-5">
            <button
              onClick={handleConfirmCourse}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base shadow-sm"
            >
              이 코스로 여행 시작하기
            </button>
          </div>
        )}

        {course.length > 0 && (
          <CourseMap course={course} title="추천 코스 지도" />
        )}

        <h2 className="text-sm font-semibold text-gray-500 mb-4">추천 하루 코스</h2>
        {course.length === 0 ? (
          <p className="text-center text-gray-400 mt-10">
            코스 데이터를 찾지 못했습니다.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {course.map((item, idx) => {
              const hasAudio = !!findPlayableAudioSpot(item.rlteTatsNm)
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
                          {item.timeLabel ? `${item.timeLabel} · ` : ''}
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

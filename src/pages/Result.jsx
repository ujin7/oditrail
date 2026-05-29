// 코스 결과
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getRelatedSpots, getSpotList } from '../api/tourApi'
import CourseMap, { RouteMapPanel } from '../components/CourseMap'
import CharacterGuide from '../components/character/CharacterGuide'
import { GreenPageHeader } from '../components/layout'
import AuxiliarySpotNotice from '../components/result/AuxiliarySpotNotice'
import CongestionInsightCard from '../components/result/CongestionInsightCard'
import CourseStartButton from '../components/result/CourseStartButton'
import RecommendationReasonCard from '../components/result/RecommendationReasonCard'
import ResultCourseList from '../components/result/ResultCourseList'
import VisitInfoCard from '../components/result/VisitInfoCard'
import { createCongestionInsight, getRecommendationReasons } from '../utils/courseInsights'
import { enrichCourseWithLocalPlaces, hasLocalPlaceItems } from '../utils/enrichCourseWithLocalPlaces'
import { generateCourse } from '../utils/generateCourse'
import { useTripStore } from '../stores/tripStore'
import { getErrorMessage } from '../utils/errors'
import { getRegionCharacter } from '../data/regionCharacters'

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
  const character = getRegionCharacter(spot)
  const backTarget = getResultBackTarget(spot)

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
    <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-[1440px] lg:px-8 lg:py-8 lg:pb-12">
      <GreenPageHeader
        title={spot?.name}
        description={spot?.area}
        backLabel={backTarget.label}
        onBack={() => navigate(backTarget.path)}
      />

      <div className="mt-5 px-5 lg:px-0">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
          <div>
            {spot?.auxiliarySpot && <AuxiliarySpotNotice />}

            {course.length > 0 && (
              <div className="mb-5">
                <CharacterGuide
                  character={character}
                  message={character.phrases.courseReady}
                  mood="happy"
                >
                  <p className="text-xs font-semibold text-gray-500">
                    {course.length}곳을 오늘 동선에 맞춰 준비했어요.
                  </p>
                </CharacterGuide>
              </div>
            )}

            <VisitInfoCard date={date} spot={spot} />

            <CongestionInsightCard insight={congestionInsight} date={date} />

            <div className="lg:hidden">
              <RecommendationReasonCard reasons={recommendationReasons} />
              <CourseStartButton show={course.length > 0} onClick={handleConfirmCourse} />
            </div>

            <ResultCourseList course={course} onOpenDetail={handleOpenDetail} />

            {course.length > 0 && (
              <div className="lg:hidden">
                <CourseMap
                  course={course}
                  title="전체 경로는 가볍게만 확인해요"
                  variant="summary"
                  showLegend={false}
                  onExpand={() => setIsRouteMapOpen(true)}
                  className="mt-5"
                />
              </div>
            )}
          </div>

          <aside className="hidden lg:sticky lg:top-28 lg:block">
            <div className="flex flex-col gap-5">
              <CourseStartButton show={course.length > 0} onClick={handleConfirmCourse} />
              <RecommendationReasonCard reasons={recommendationReasons} />
              {course.length > 0 && (
                <CourseMap
                  course={course}
                  title="전체 경로는 가볍게만 확인해요"
                  variant="summary"
                  showLegend={false}
                  onExpand={() => setIsRouteMapOpen(true)}
                />
              )}
            </div>
          </aside>
        </div>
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

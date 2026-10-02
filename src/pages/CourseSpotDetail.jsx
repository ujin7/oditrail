import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import CourseMap, { RouteMapPanel } from '../components/CourseMap'
import CourseCharacterGuide from '../components/course/CourseCharacterGuide'
import CourseIntroCard from '../components/course/CourseIntroCard'
import CourseNextActionCard from '../components/course/CourseNextActionCard'
import CourseProgressCard from '../components/course/CourseProgressCard'
import ExperienceStorySection from '../components/course/ExperienceStorySection'
import LocalPlaceInfo from '../components/course/LocalPlaceInfo'
import MissionSection from '../components/course/MissionSection'
import OfficialAudioSection from '../components/course/OfficialAudioSection'
import QuestionSection from '../components/course/QuestionSection'
import { PageContent, PageHeader, PageShell } from '../components/layout'
import { useCourseAnswer } from '../hooks/course/useCourseAnswer'
import { useCourseExperience } from '../hooks/course/useCourseExperience'
import { useMissionProgress } from '../hooks/course/useMissionProgress'
import { useOfficialAudio } from '../hooks/course/useOfficialAudio'
import { enrichCourseWithLocalPlaces, hasLocalPlaceItems } from '../utils/enrichCourseWithLocalPlaces'
import { speakText, stopSpeaking } from '../utils/experience'
import {
  completeCourseItem,
  getCourseCategoryLabel,
  isMealItem,
  isRestItem,
} from '../utils/course'
import { useTripStore } from '../stores/tripStore'
import { getRegionCharacter } from '../data/regionCharacters'
import { getDisplaySpotName } from '../utils/spotName'
import { normalizeImageUrl } from '../utils/audioUrl'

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
  const [speaking, setSpeaking] = useState(false)
  const [isStoryOpen, setIsStoryOpen] = useState(false)
  const [isMapOpen, setIsMapOpen] = useState(false)

  const { content, details, loading } = useCourseExperience(item)
  const mission = useMissionProgress(item, details.mission)
  const courseAnswer = useCourseAnswer(item, selectedSpot, selectedDate)
  const categoryLabel = content?.category || getCourseCategoryLabel(item?.rlteCtgryLclsNm)
  const displayRegion = content?.region || selectedSpot?.area || item?.rlteCtgryMclsNm
  const displayTitle = getDisplaySpotName(content?.title || item?.rlteTatsNm, selectedSpot?.area)
  const heroImageUrl = getCourseHeroImageUrl(content, item)
  const introImageUrl = getCourseIntroImageUrl(content, item)
  const canShowOfficialAudio = Boolean(item && !item.isScheduleSlot && !isMealItem(item) && !isRestItem(item))
  const isLocalPlace = Boolean(item?.isLocalPlace)
  const isLocalSearchFallback = Boolean(item?.isLocalSearchFallback)
  const character = getRegionCharacter(selectedSpot || item)
  const isLastItem = itemIndex >= course.length - 1
  const spotKey = item?.experienceContent?.api_title ||
    item?.api_title ||
    item?.title ||
    item?.name ||
    item?.rlteTatsNm ||
    ''
  const officialAudio = useOfficialAudio({
    item,
    spotKey,
    enabled: canShowOfficialAudio,
    displayTitle,
  })
  const hasExperienceStorySection = Boolean(details.story)
  const hasOfficialAudioSection = Boolean(canShowOfficialAudio && (officialAudio.audioUrl || officialAudio.error))
  const hasMissionSection = Boolean(details.mission)
  const hasQuestionSection = Boolean(details.question)
  const sectionNumbers = getCourseSectionNumbers({
    story: hasExperienceStorySection,
    officialAudio: hasOfficialAudioSection,
    mission: hasMissionSection,
    question: hasQuestionSection,
  })
  const badges = [
    isLocalSearchFallback
      ? { label: '직접 확인 필요', tone: 'gray' }
      : isLocalPlace ? { label: '카카오 로컬', tone: 'green' } : { label: '공공데이터', tone: 'gray' },
    isLocalPlace && { label: getLocalPlaceTypeLabel(item), tone: 'gray' },
    content && { label: '체험 콘텐츠 있음', tone: 'green' },
    canShowOfficialAudio && officialAudio.audioUrl && { label: '공식 오디오', tone: 'gray' },
  ].filter(Boolean)

  useEffect(() => {
    if (!item) {
      navigate(currentTrip ? '/journey' : '/result', { replace: true })
      return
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

  useEffect(() => stopSpeaking, [])

  function handleSpeakStory() {
    const script = makeDeviceTtsScript(displayTitle, details.story)
    if (!script) return
    speakText(script, {
      rate: details.ttsRate,
      pitch: details.ttsPitch,
    })
    setSpeaking(true)
  }

  function handleStop() {
    stopSpeaking()
    setSpeaking(false)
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
      setCurrentTrip({
        ...currentTrip,
        completedAt: currentTrip.completedAt || new Date().toISOString(),
      })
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
    <PageShell>
      <PageHeader
        title={displayTitle}
        description={[displayRegion, categoryLabel].filter(Boolean).join(' · ')}
        backLabel={currentTrip ? '여행으로 돌아가기' : '코스 목록으로'}
        onBack={() => navigate(currentTrip ? '/journey' : '/result')}
        backgroundImageUrl={heroImageUrl}
        variant="light"
      >
        {currentTrip && (
          <p className="mt-3 text-sm font-bold text-[#075f5b]">현재 여행 {progressLabel}</p>
        )}
      </PageHeader>

      <PageContent>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <div>
            {currentTrip && (
              <div className="lg:hidden">
                <CourseProgressCard item={item} progressLabel={progressLabel} isLast={isLastItem} />
              </div>
            )}

            <CourseCharacterGuide
              character={character}
              item={item}
              itemIndex={itemIndex}
              courseLength={course.length}
              isLocalPlace={isLocalPlace}
              isLocalSearchFallback={isLocalSearchFallback}
            />

            {(isLocalPlace || isLocalSearchFallback) && <LocalPlaceInfo item={item} />}

            <CourseIntroCard intro={details.intro} badges={badges} title={displayTitle} />

            <ExperienceStorySection
              character={character}
              displayTitle={displayTitle}
              story={details.story}
              speaking={speaking}
              isOpen={isStoryOpen}
              sectionNumber={sectionNumbers.story}
              onSpeak={handleSpeakStory}
              onStop={handleStop}
              onToggleOpen={() => setIsStoryOpen(prev => !prev)}
            />

            {hasOfficialAudioSection && (
              <OfficialAudioSection
                character={character}
                error={officialAudio.error}
                imageUrl={officialAudio.imageUrl || introImageUrl || heroImageUrl}
                title={officialAudio.title}
                displayTitle={displayTitle}
                playableStories={officialAudio.playableStories}
                audioUrl={officialAudio.audioUrl}
                fallbackScript={officialAudio.officialStory?.script}
                sectionNumber={sectionNumbers.officialAudio}
              />
            )}

            <MissionSection
              character={character}
              mission={details.mission}
              steps={mission.steps}
              progress={mission.progress}
              sectionNumber={sectionNumbers.mission}
              onToggleStep={mission.toggleStep}
            />

            <QuestionSection
              character={character}
              question={details.question}
              answer={courseAnswer.answer}
              answerSaved={courseAnswer.answerSaved}
              sectionNumber={sectionNumbers.question}
              onAnswerChange={courseAnswer.updateAnswer}
              onSaveAnswer={courseAnswer.saveAnswer}
            />

            {currentTrip && (
              <div className="lg:hidden">
                <CourseMap
                  course={course}
                  currentIndex={itemIndex}
                  title="가볍게 보는 현재 경로"
                  variant="mini"
                  showLegend={false}
                  onExpand={() => setIsMapOpen(true)}
                />
                <CourseNextActionCard isLast={isLastItem} onComplete={handleComplete} />
              </div>
            )}

            {!currentTrip && (
              <button
                onClick={handleComplete}
                className="flex h-16 w-full items-center justify-center rounded-2xl bg-[#075f5b] px-4 py-4 text-base font-black text-white shadow-lg shadow-[#075f5b]/15 transition-colors hover:bg-[#044744]"
              >
                완료하기
              </button>
            )}
          </div>

          {currentTrip && (
            <aside className="hidden lg:sticky lg:top-28 lg:flex lg:flex-col lg:gap-5">
              <CourseProgressCard item={item} progressLabel={progressLabel} isLast={isLastItem} />
              <CourseMap
                course={course}
                currentIndex={itemIndex}
                title="가볍게 보는 현재 경로"
                variant="mini"
                showLegend={false}
                onExpand={() => setIsMapOpen(true)}
              />
              <CourseNextActionCard isLast={isLastItem} onComplete={handleComplete} />
            </aside>
          )}
        </div>
      </PageContent>

      <RouteMapPanel
        open={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        course={course}
        currentIndex={itemIndex}
        title="현재 코스 자세히 보기"
      />
    </PageShell>
  )
}

function getLocalPlaceTypeLabel(item) {
  if (isMealItem(item)) return '주변 식당'
  if (isRestItem(item)) return '주변 카페'
  return '주변 장소'
}

function hasCourseChanged(previousCourse = [], nextCourse = []) {
  if (previousCourse.length !== nextCourse.length) return true

  return nextCourse.some((item, index) => {
    const previous = previousCourse[index]
    return previous?.rlteTatsCd !== item?.rlteTatsCd ||
      previous?.rlteTatsNm !== item?.rlteTatsNm ||
      previous?.isLocalPlace !== item?.isLocalPlace ||
      previous?.isLocalSearchFallback !== item?.isLocalSearchFallback
  })
}

function getCourseSectionNumbers(sections) {
  let nextNumber = 0

  return Object.entries(sections).reduce((numbers, [key, visible]) => ({
    ...numbers,
    [key]: visible ? nextNumber += 1 : null,
  }), {})
}

function makeDeviceTtsScript(title, story) {
  return [title, story]
    .filter(value => String(value || '').trim())
    .join('\n\n')
}

function getCourseHeroImageUrl(content, item) {
  const heroUrl = content?.hero_url ||
    item?.hero_url ||
    item?.heroUrl ||
    item?.experienceContent?.hero_url

  return normalizeImageUrl(heroUrl || '')
}

function getCourseIntroImageUrl(content, item) {
  const heroImageUrl = getCourseHeroImageUrl(content, item)
  const candidates = [
    content?.image_url ||
    item?.image_url ||
    item?.imageUrl ||
    item?.experienceContent?.image_url,
    content?.thumbnail_url ||
    item?.thumbnail_url ||
    item?.thumbnailUrl ||
    item?.experienceContent?.thumbnail_url ||
    item?.firstimage ||
    item?.firstImage,
  ]

  return candidates
    .map(value => normalizeImageUrl(value || ''))
    .find(value => value && value !== heroImageUrl) || ''
}

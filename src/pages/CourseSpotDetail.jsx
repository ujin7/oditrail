import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import CourseMap, { RouteMapPanel } from '../components/CourseMap'
import CourseIntroCard from '../components/course/CourseIntroCard'
import CourseNextActionCard from '../components/course/CourseNextActionCard'
import CourseProgressCard from '../components/course/CourseProgressCard'
import ExperienceStorySection from '../components/course/ExperienceStorySection'
import LocalPlaceInfo from '../components/course/LocalPlaceInfo'
import MissionSection from '../components/course/MissionSection'
import OfficialAudioSection from '../components/course/OfficialAudioSection'
import QuestionSection from '../components/course/QuestionSection'
import { PageBackButton, PageContent, PageHeader, PageShell } from '../components/layout'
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
import { getImageCreditForUrl } from '../utils/imageAttribution'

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
  const [storyCharIndex, setStoryCharIndex] = useState(null)
  const [isStoryOpen, setIsStoryOpen] = useState(false)
  const [isMapOpen, setIsMapOpen] = useState(false)

  const { content, details, loading } = useCourseExperience(item)
  const tripProgressKey = currentTrip?.progressKey || ''
  const mission = useMissionProgress(item, details.mission, tripProgressKey)
  const courseAnswer = useCourseAnswer(item, selectedSpot, selectedDate, tripProgressKey)
  const categoryLabel = content?.category || getCourseCategoryLabel(item?.rlteCtgryLclsNm)
  const displayRegion = content?.region || selectedSpot?.area || item?.rlteCtgryMclsNm
  const displayTitle = getDisplaySpotName(content?.title || item?.rlteTatsNm, selectedSpot?.area)
  const heroImageUrl = getCourseHeroImageUrl(content, item)
  const heroImageCredit = getImageCreditForUrl(heroImageUrl, content, item)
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
  const hasOfficialAudioSection = Boolean(canShowOfficialAudio && officialAudio.audioUrl)
  const hasMissionSection = Boolean(details.mission)
  const hasQuestionSection = Boolean(details.question)
  const sectionNumbers = getCourseSectionNumbers({
    story: hasExperienceStorySection,
    officialAudio: hasOfficialAudioSection,
    mission: hasMissionSection,
    question: hasQuestionSection,
  })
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
      onBoundary: boundary => setStoryCharIndex(boundary.charIndex),
      onEnd: () => {
        setStoryCharIndex(null)
        setSpeaking(false)
      },
      onError: () => {
        setStoryCharIndex(null)
        setSpeaking(false)
      },
    })
    setStoryCharIndex(0)
    setSpeaking(true)
  }

  function handleStop() {
    stopSpeaking()
    setStoryCharIndex(null)
    setSpeaking(false)
  }

  function handleComplete() {
    completeCourseItem({ item, spot: selectedSpot, date: selectedDate, progressKey: tripProgressKey })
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

  function handlePrevious() {
    if (!currentTrip || itemIndex <= 0) return
    navigate(`/course-spot/${itemIndex - 1}`)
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
      {heroImageUrl ? (
        <PageHeader
        title={displayTitle}
        description={[displayRegion, categoryLabel].filter(Boolean).join(' · ')}
        backLabel={currentTrip ? '여행으로 돌아가기' : '코스 목록으로'}
        onBack={() => navigate(currentTrip ? '/journey' : '/result')}
        backgroundImageUrl={heroImageUrl}
        imageCredit={heroImageCredit}
        variant="light"
        className="rounded-[var(--radius-panel)]"
        >
          {currentTrip && (
            <p className="mt-3 text-sm font-bold text-[#075f5b]">현재 여행 {progressLabel}</p>
          )}
        </PageHeader>
      ) : (
        <SpotFallbackHeader
          title={displayTitle}
          description={[displayRegion, categoryLabel].filter(Boolean).join(' · ')}
          progressLabel={currentTrip ? progressLabel : ''}
          backLabel={currentTrip ? '여행으로 돌아가기' : '코스 목록으로'}
          onBack={() => navigate(currentTrip ? '/journey' : '/result')}
        />
      )}

      <PageContent>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <div className="min-w-0">
            {(isLocalPlace || isLocalSearchFallback) && <LocalPlaceInfo item={item} />}

            <CourseIntroCard intro={details.intro} />

            <ExperienceStorySection
              character={character}
              displayTitle={displayTitle}
              story={details.story}
              speaking={speaking}
              activeCharIndex={storyCharIndex}
              isOpen={isStoryOpen}
              sectionNumber={sectionNumbers.story}
              onSpeak={handleSpeakStory}
              onStop={handleStop}
              onToggleOpen={() => setIsStoryOpen(prev => !prev)}
            />

            {hasOfficialAudioSection && (
              <OfficialAudioSection
                error={officialAudio.error}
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
                  mobileFlat
                  onExpand={() => setIsMapOpen(true)}
                />
                <CourseNextActionCard
                  isLast={isLastItem}
                  showPrevious={itemIndex > 0}
                  onComplete={handleComplete}
                  onPrevious={handlePrevious}
                />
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
              <CourseNextActionCard
                isLast={isLastItem}
                showPrevious={itemIndex > 0}
                onComplete={handleComplete}
                onPrevious={handlePrevious}
              />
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

function makeDeviceTtsScript(_title, story) {
  return String(story || '').trim()
}

function SpotFallbackHeader({ backLabel, description, onBack, progressLabel, title }) {
  return (
    <header className="relative overflow-hidden rounded-[var(--radius-panel)] border border-[#d8eee5] bg-[#e7f3ed] px-5 py-5 shadow-[0_10px_22px_rgba(48,43,41,0.06)] lg:px-7 lg:py-6">
      <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#075f5b] via-[#8fb7a5] to-[#075f5b]" />
      <PageBackButton onClick={onBack} className="mb-4">
        {backLabel}
      </PageBackButton>
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#88644F]">
        ODITRAIL
      </p>
      <h1 className="mt-2 text-balance-ko text-[28px] font-black leading-tight text-[#302B29] lg:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-2 text-sm font-semibold text-[#6f6259]">
          {description}
        </p>
      )}
      {progressLabel && (
        <p className="mt-3 inline-flex rounded-full bg-white/78 px-3 py-1.5 text-xs font-black text-[#075f5b]">
          현재 여행 {progressLabel}
        </p>
      )}
    </header>
  )
}

function getCourseHeroImageUrl(content, item) {
  const heroUrl = content?.hero_url ||
    item?.hero_url ||
    item?.heroUrl ||
    item?.experienceContent?.hero_url

  return normalizeImageUrl(heroUrl || '')
}

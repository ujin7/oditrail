import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import CourseMap from '../components/CourseMap'
import CharacterGuide from '../components/character/CharacterGuide'
import ExperienceStorySection from '../components/course/ExperienceStorySection'
import LocalPlaceInfo from '../components/course/LocalPlaceInfo'
import MissionSection from '../components/course/MissionSection'
import OfficialAudioSection from '../components/course/OfficialAudioSection'
import QuestionSection from '../components/course/QuestionSection'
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

  const { content, details, loading } = useCourseExperience(item)
  const mission = useMissionProgress(item, details.mission)
  const courseAnswer = useCourseAnswer(item, selectedSpot, selectedDate)
  const categoryLabel = content?.category || getCourseCategoryLabel(item?.rlteCtgryLclsNm)
  const displayRegion = content?.region || selectedSpot?.area || item?.rlteCtgryMclsNm
  const displayTitle = content?.title || item?.rlteTatsNm
  const canShowOfficialAudio = Boolean(item && !item.isScheduleSlot && !isMealItem(item) && !isRestItem(item))
  const isLocalPlace = Boolean(item?.isLocalPlace)
  const isLocalSearchFallback = Boolean(item?.isLocalSearchFallback)
  const character = getRegionCharacter(selectedSpot || item)
  const characterMessage = getCharacterSpotMessage({
    character,
    item,
    itemIndex,
    courseLength: course.length,
    isLocalPlace,
    isLocalSearchFallback,
  })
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
    if (!details.story) return
    speakText(details.story)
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
              <span className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full text-xs font-bold shrink-0">
                {itemIndex < course.length - 1 ? '진행중' : '마지막 장소'}
              </span>
            </div>
          </section>
        )}

        <div className="mb-4">
          <CharacterGuide
            character={character}
            message={characterMessage}
            mood={getCharacterMood({ item, isLocalPlace, isLocalSearchFallback })}
          />
        </div>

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

        {(isLocalPlace || isLocalSearchFallback) && <LocalPlaceInfo item={item} />}

        {canShowOfficialAudio && (
          <OfficialAudioSection
            character={character}
            error={officialAudio.error}
            imageUrl={officialAudio.imageUrl}
            title={officialAudio.title}
            displayTitle={displayTitle}
            playableStories={officialAudio.playableStories}
            audioUrl={officialAudio.audioUrl}
            fallbackScript={officialAudio.officialStory?.script}
          />
        )}

        <ExperienceStorySection
          character={character}
          story={details.story}
          speaking={speaking}
          isOpen={isStoryOpen}
          onSpeak={handleSpeakStory}
          onStop={handleStop}
          onToggleOpen={() => setIsStoryOpen(prev => !prev)}
        />

        <MissionSection
          character={character}
          mission={details.mission}
          steps={mission.steps}
          progress={mission.progress}
          onToggleStep={mission.toggleStep}
        />

        <QuestionSection
          character={character}
          question={details.question}
          answer={courseAnswer.answer}
          answerSaved={courseAnswer.answerSaved}
          onAnswerChange={courseAnswer.updateAnswer}
          onSaveAnswer={courseAnswer.saveAnswer}
        />

        {currentTrip && (
          <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
            <p className="text-xs text-gray-400">다음 행동</p>
            <p className="text-sm text-gray-700 mt-1 leading-relaxed">
              {itemIndex < course.length - 1
                ? '현재 장소를 충분히 둘러봤다면 다음 장소로 이동해보세요.'
                : '마지막 장소까지 둘러봤다면 여행을 완료하고 오늘의 기록을 남겨보세요.'}
            </p>
            <button
              onClick={handleComplete}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base mt-4"
            >
              {itemIndex < course.length - 1 ? '다음 장소로 이동' : '여행 완료하기'}
            </button>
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

function getLocalPlaceTypeLabel(item) {
  if (isMealItem(item)) return '주변 식당'
  if (isRestItem(item)) return '주변 카페'
  return '주변 장소'
}

function getCharacterSpotMessage({
  character,
  item,
  itemIndex,
  courseLength,
  isLocalPlace,
  isLocalSearchFallback,
}) {
  if (!character?.phrases) return ''
  if (isLocalSearchFallback) return character.phrases.fallback
  if (isLocalPlace && isMealItem(item)) return character.phrases.localMeal
  if (isLocalPlace && isRestItem(item)) return character.phrases.localRest
  if (courseLength > 0 && itemIndex >= courseLength - 1) return character.phrases.complete
  return character.phrases.spotIntro
}

function getCharacterMood({ item, isLocalPlace, isLocalSearchFallback }) {
  if (isLocalSearchFallback) return 'curious'
  if (isLocalPlace) return 'happy'
  if (isMealItem(item) || isRestItem(item)) return 'happy'
  return 'default'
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

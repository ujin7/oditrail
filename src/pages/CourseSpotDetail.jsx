import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  findExperienceContent,
  findExperienceContentFromDB,
  makeImmersiveScript,
  speakText,
  stopSpeaking,
} from '../utils/experience'
import { readSession } from '../utils/session'

const CATEGORY_LABELS = {
  관광지: '관광',
  식사: '식사',
  휴식: '휴식',
  음식: '음식',
  숙박: '숙박',
  auxiliary: '선택 관광지',
}

export default function CourseSpotDetail() {
  const navigate = useNavigate()
  const { index } = useParams()
  const course = readSession('selectedCourse') || []
  const selectedSpot = readSession('selectedSpot')
  const selectedDate = readSession('selectedDate')
  const item = course[Number(index)]
  const [dbExperience, setDbExperience] = useState(null)
  const [loading, setLoading] = useState(true)
  const [speaking, setSpeaking] = useState(false)

  const progressKey = useMemo(
    () => `courseProgress:${selectedSpot?.name || 'unknown'}:${selectedDate?.baseYmd || 'no-date'}`,
    [selectedDate?.baseYmd, selectedSpot?.name]
  )
  const details = useMemo(() => {
    const localExperience = findExperienceContent(item?.rlteTatsNm)
    return createCourseItemDetails(item, dbExperience || localExperience)
  }, [dbExperience, item])

  useEffect(() => {
    if (!item) {
      navigate('/result', { replace: true })
      return
    }

    let ignore = false

    async function loadExperience() {
      if (isMealItem(item) || isRestItem(item)) {
        setLoading(false)
        return
      }

      const experience = await findExperienceContentFromDB(item.rlteTatsNm)
      if (!ignore) {
        setDbExperience(experience)
        setLoading(false)
      }
    }

    loadExperience()

    return () => {
      ignore = true
    }
  }, [item, navigate])

  useEffect(() => stopSpeaking, [])

  function handleSpeak() {
    speakText(details.script)
    setSpeaking(true)
  }

  function handleStop() {
    stopSpeaking()
    setSpeaking(false)
  }

  function handleComplete() {
    const current = readCourseProgress(progressKey)
    const itemId = getCourseItemId(item)
    writeCourseProgress(progressKey, { ...current, [itemId]: true })
    stopSpeaking()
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
        <button onClick={() => navigate('/result')} className="text-emerald-300 text-sm mb-2">
          코스로 돌아가기
        </button>
        <h1 className="text-2xl font-bold">{item.rlteTatsNm}</h1>
        <p className="text-emerald-200 text-sm mt-1">
          {CATEGORY_LABELS[item.rlteCtgryLclsNm] || item.rlteCtgryLclsNm}
          {item.rlteCtgryMclsNm ? ` · ${item.rlteCtgryMclsNm}` : ''}
        </p>
      </div>

      <div className="px-5 mt-5">
        <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
          <p className="text-xs text-gray-400 mb-2">이 장소에서</p>
          <p className="text-sm text-gray-700 leading-relaxed">{details.summary}</p>
        </section>

        <section className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 mb-4">
          <p className="text-xs text-emerald-600 font-bold mb-3">OdiTrail 해설</p>
          <div className="flex gap-3 items-start">
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
              O
            </div>
            <div className="bg-white border border-emerald-100 rounded-2xl rounded-tl-sm px-4 py-3">
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{details.script}</p>
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <button
              onClick={handleSpeak}
              className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold"
            >
              해설 듣기
            </button>
            <button
              onClick={handleStop}
              className="bg-white border border-gray-200 text-gray-500 px-4 py-2.5 rounded-xl text-sm font-bold"
            >
              정지
            </button>
          </div>
          {speaking && <p className="text-xs text-emerald-600 mt-2">해설을 재생 중입니다.</p>}
        </section>

        <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
          <p className="text-sm font-bold text-gray-800">미션</p>
          <p className="text-sm text-gray-600 mt-2">{details.mission}</p>
          <p className="text-sm font-bold text-gray-800 mt-4">질문</p>
          <p className="text-sm text-gray-600 mt-2">{details.question}</p>
        </section>

        <button
          onClick={handleComplete}
          className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base"
        >
          완료하기
        </button>
      </div>
    </div>
  )
}

function createCourseItemDetails(item, experience) {
  if (isMealItem(item)) {
    return {
      summary: '여행 중 잠시 쉬어가며 지역의 분위기를 느끼는 식사 시간입니다.',
      script: '잠시 쉬어가며 오늘 여행의 분위기를 느껴보세요. 음식의 온도와 주변의 소리를 천천히 받아들이며 다음 여정을 준비합니다.',
      mission: '오늘 여행에서 가장 기억에 남는 장면을 떠올리며 식사해보세요.',
      question: '이 지역의 분위기를 맛으로 표현한다면 어떤 단어가 어울릴까요?',
    }
  }

  if (isRestItem(item)) {
    return {
      summary: '다음 장소로 이동하기 전 속도를 늦추고 여행을 정리하는 시간입니다.',
      script: '잠시 쉬어가며 오늘 여행의 분위기를 느껴보세요. 방금 지나온 길과 아직 남은 여정을 천천히 이어봅니다.',
      mission: '가장 편안하게 느껴지는 순간을 기록해보세요.',
      question: '지금 몸과 마음이 가장 편하게 느끼는 것은 무엇인가요?',
    }
  }

  const spotName = item?.rlteTatsNm
  const script = makeImmersiveScript({
    spotName,
    apiScript: '',
    experience,
  })

  return {
    summary: experience
      ? `${spotName}의 체험 콘텐츠를 따라 코스의 중심 장면을 만나봅니다.`
      : `${spotName}에서 지역의 풍경과 분위기를 직접 감각해보는 시간입니다.`,
    script,
    mission: experience?.mission || '이 장소에서 가장 먼저 눈에 들어오는 장면 하나를 10초 동안 바라보세요.',
    question: experience?.question || '이 장소를 한 문장으로 기억한다면 어떤 문장이 좋을까요?',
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

function isMealItem(item) {
  return item?.rlteCtgryLclsNm === '식사' || item?.rlteCtgryLclsNm === '음식'
}

function isRestItem(item) {
  return item?.rlteCtgryLclsNm === '휴식'
}

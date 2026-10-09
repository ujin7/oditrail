import { useEffect, useMemo, useState } from 'react'
import { isMealItem, isRestItem } from '../../utils/course'
import { findExperienceContentFromDB } from '../../utils/experience'

export function useCourseExperience(item) {
  const [dbExperience, setDbExperience] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false

    async function loadExperience() {
      setLoading(true)
      setDbExperience(null)

      if (!item) {
        setLoading(false)
        return
      }

      if (isMealItem(item) || isRestItem(item)) {
        setLoading(false)
        return
      }

      if (item.experienceContent) {
        setDbExperience(item.experienceContent)
        setLoading(false)
        return
      }

      const experience = await findExperienceContentFromDB(item.rlteTatsNm)
      if (!ignore) {
        setDbExperience(isExperienceMatch(item.rlteTatsNm, experience) ? experience : null)
        setLoading(false)
      }
    }

    loadExperience()

    return () => {
      ignore = true
    }
  }, [item])

  const content = item?.experienceContent || dbExperience
  const details = useMemo(() => createCourseItemDetails(item, content), [content, item])

  return {
    content,
    details,
    loading,
  }
}

function isExperienceMatch(spotName, experience) {
  if (!experience) return false

  const targetName = normalizeName(spotName)
  const experienceNames = [experience.title, experience.api_title]
    .map(normalizeName)
    .filter(Boolean)

  return experienceNames.some(name =>
    name === targetName ||
    (name.length >= 4 && targetName.includes(name)) ||
    (targetName.length >= 4 && name.includes(targetName))
  )
}

function normalizeName(value = '') {
  return String(value)
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/경주시|경주/g, '')
    .replace(/\s/g, '')
    .trim()
    .toLowerCase()
}

function createCourseItemDetails(item, experience) {
  if (item?.isLocalSearchFallback) {
    return {
      intro: `${item.rlteTatsNm}은 주변 장소 자동 검색이 필요한 일정입니다.`,
      story: '',
      ttsRate: null,
      ttsPitch: null,
      mission: '',
      question: '',
    }
  }

  if (item?.isLocalPlace) {
    return {
      intro: `${item.rlteTatsNm}은 카카오 로컬에서 찾은 ${isMealItem(item) ? '주변 식사 장소' : '주변 카페'}입니다.`,
      story: '',
      ttsRate: null,
      ttsPitch: null,
      mission: '',
      question: '',
    }
  }

  if (isMealItem(item)) {
    return {
      intro: '여행 중 잠시 쉬어가는 식사 시간입니다.',
      story: '',
      ttsRate: null,
      ttsPitch: null,
      mission: '',
      question: '',
    }
  }

  if (isRestItem(item)) {
    return {
      intro: '다음 장소로 이동하기 전 잠시 쉬어가는 시간입니다.',
      story: '',
      ttsRate: null,
      ttsPitch: null,
      mission: '',
      question: '',
    }
  }

  return {
    intro: experience?.intro || '',
    story: experience?.tts_script || experience?.script || experience?.story || '',
    ttsRate: experience?.tts_rate,
    ttsPitch: experience?.tts_pitch,
    mission: experience?.mission || '',
    question: experience?.question || '',
  }
}

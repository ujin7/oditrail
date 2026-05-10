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
        setDbExperience(experience)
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

function createCourseItemDetails(item, experience) {
  if (item?.isLocalSearchFallback) {
    return {
      intro: `${item.rlteTatsNm}은 주변 장소 자동 검색이 필요한 일정입니다.`,
      story: '',
      mission: '',
      question: '',
    }
  }

  if (item?.isLocalPlace) {
    return {
      intro: `${item.rlteTatsNm}은 카카오 로컬에서 찾은 ${isMealItem(item) ? '주변 식사 장소' : '주변 카페'}입니다.`,
      story: '',
      mission: '',
      question: '',
    }
  }

  if (isMealItem(item)) {
    return {
      intro: '여행 중 잠시 쉬어가는 식사 시간입니다.',
      story: '',
      mission: '',
      question: '',
    }
  }

  if (isRestItem(item)) {
    return {
      intro: '다음 장소로 이동하기 전 잠시 쉬어가는 시간입니다.',
      story: '',
      mission: '',
      question: '',
    }
  }

  return {
    intro: experience?.intro || '',
    story: experience?.story || '',
    mission: experience?.mission || '',
    question: experience?.question || '',
  }
}

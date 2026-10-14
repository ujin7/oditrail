import { useEffect, useState } from 'react'
import { makeCourseAnswerKey, readStoredCourseAnswer } from '../../utils/experienceRecords'
import { getLocalStorage, writeTextStorage } from '../../utils/storage'

export function useCourseAnswer(item, selectedSpot, selectedDate, progressKey = '') {
  const [answer, setAnswer] = useState(() => readStoredCourseAnswer(item, selectedSpot, selectedDate, progressKey))
  const [answerSaved, setAnswerSaved] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnswer(readStoredCourseAnswer(item, selectedSpot, selectedDate, progressKey))
      setAnswerSaved(false)
    }, 0)

    return () => clearTimeout(timer)
  }, [item, selectedDate, selectedSpot, progressKey])

  function updateAnswer(nextAnswer) {
    setAnswer(nextAnswer)
    setAnswerSaved(false)
  }

  function saveAnswer() {
    writeTextStorage(getLocalStorage(), makeCourseAnswerKey(item, selectedSpot, selectedDate, progressKey), answer)
    setAnswerSaved(true)
  }

  return {
    answer,
    answerSaved,
    updateAnswer,
    saveAnswer,
  }
}

import { useEffect, useState } from 'react'
import { getCourseItemId } from '../../utils/course'
import { getLocalStorage, readTextStorage, writeTextStorage } from '../../utils/storage'

export function useCourseAnswer(item, selectedSpot, selectedDate) {
  const [answer, setAnswer] = useState(() => readAnswer(item, selectedSpot, selectedDate))
  const [answerSaved, setAnswerSaved] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnswer(readAnswer(item, selectedSpot, selectedDate))
      setAnswerSaved(false)
    }, 0)

    return () => clearTimeout(timer)
  }, [item, selectedDate, selectedSpot])

  function updateAnswer(nextAnswer) {
    setAnswer(nextAnswer)
    setAnswerSaved(false)
  }

  function saveAnswer() {
    writeTextStorage(getLocalStorage(), makeAnswerKey(item, selectedSpot, selectedDate), answer)
    setAnswerSaved(true)
  }

  return {
    answer,
    answerSaved,
    updateAnswer,
    saveAnswer,
  }
}

function makeAnswerKey(item, selectedSpot, selectedDate) {
  return `courseAnswer:${selectedSpot?.name || 'unknown'}:${selectedDate?.baseYmd || 'no-date'}:${getCourseItemId(item)}`
}

function readAnswer(item, selectedSpot, selectedDate) {
  if (!item) return ''
  return readTextStorage(getLocalStorage(), makeAnswerKey(item, selectedSpot, selectedDate))
}

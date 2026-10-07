import { useEffect, useState } from 'react'
import { getCourseItemId } from '../../utils/course'
import { getLocalStorage, readTextStorage, writeTextStorage } from '../../utils/storage'

export function useCourseAnswer(item, selectedSpot, selectedDate, progressKey = '') {
  const [answer, setAnswer] = useState(() => readAnswer(item, selectedSpot, selectedDate, progressKey))
  const [answerSaved, setAnswerSaved] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnswer(readAnswer(item, selectedSpot, selectedDate, progressKey))
      setAnswerSaved(false)
    }, 0)

    return () => clearTimeout(timer)
  }, [item, selectedDate, selectedSpot, progressKey])

  function updateAnswer(nextAnswer) {
    setAnswer(nextAnswer)
    setAnswerSaved(false)
  }

  function saveAnswer() {
    writeTextStorage(getLocalStorage(), makeAnswerKey(item, selectedSpot, selectedDate, progressKey), answer)
    setAnswerSaved(true)
  }

  return {
    answer,
    answerSaved,
    updateAnswer,
    saveAnswer,
  }
}

function makeAnswerKey(item, selectedSpot, selectedDate, progressKey = '') {
  if (progressKey) return `courseAnswer:${progressKey}:${getCourseItemId(item)}`
  return `courseAnswer:${selectedSpot?.name || 'unknown'}:${selectedDate?.baseYmd || 'no-date'}:${getCourseItemId(item)}`
}

function readAnswer(item, selectedSpot, selectedDate, progressKey = '') {
  if (!item) return ''
  return readTextStorage(getLocalStorage(), makeAnswerKey(item, selectedSpot, selectedDate, progressKey))
}

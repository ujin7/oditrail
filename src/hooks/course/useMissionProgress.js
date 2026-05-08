import { useEffect, useMemo, useState } from 'react'
import { getCourseItemId } from '../../utils/course'
import { getLocalStorage, readJsonStorage, writeJsonStorage } from '../../utils/storage'

export function useMissionProgress(item, mission) {
  const [progress, setProgress] = useState(() => readMissionProgress(item))
  const steps = useMemo(() => parseMissionSteps(mission), [mission])

  useEffect(() => {
    const timer = setTimeout(() => {
      setProgress(readMissionProgress(item))
    }, 0)

    return () => clearTimeout(timer)
  }, [item])

  function toggleStep(index) {
    const nextProgress = {
      ...progress,
      [index]: !progress[index],
    }

    writeJsonStorage(getLocalStorage(), makeMissionProgressKey(item), nextProgress)
    setProgress(nextProgress)
  }

  return {
    steps,
    progress,
    toggleStep,
  }
}

function parseMissionSteps(mission = '') {
  const text = mission.trim()
  if (!text) return []

  const matches = [...text.matchAll(/(?:^|\n)\s*\d+\.\s*([\s\S]*?)(?=(?:\n\s*\d+\.\s*)|$)/g)]
  const steps = matches
    .map(match => match[1].trim())
    .filter(Boolean)

  return steps.length >= 2 ? steps : []
}

function makeMissionProgressKey(item) {
  return `mission-progress-${getCourseItemId(item)}`
}

function readMissionProgress(item) {
  if (!item) return {}
  return readJsonStorage(getLocalStorage(), makeMissionProgressKey(item), {})
}

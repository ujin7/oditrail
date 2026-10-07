import { useEffect, useMemo, useState } from 'react'
import { getCourseItemId } from '../../utils/course'
import { getLocalStorage, readJsonStorage, writeJsonStorage } from '../../utils/storage'

export function useMissionProgress(item, mission, progressKey = '') {
  const [progress, setProgress] = useState(() => readMissionProgress(item, progressKey))
  const steps = useMemo(() => parseMissionSteps(mission), [mission])

  useEffect(() => {
    const timer = setTimeout(() => {
      setProgress(readMissionProgress(item, progressKey))
    }, 0)

    return () => clearTimeout(timer)
  }, [item, progressKey])

  function toggleStep(index) {
    const nextProgress = {
      ...progress,
      [index]: !progress[index],
    }

    writeJsonStorage(getLocalStorage(), makeMissionProgressKey(item, progressKey), nextProgress)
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

function makeMissionProgressKey(item, progressKey = '') {
  if (progressKey) return `mission-progress:${progressKey}:${getCourseItemId(item)}`
  return `mission-progress-${getCourseItemId(item)}`
}

function readMissionProgress(item, progressKey = '') {
  if (!item) return {}
  return readJsonStorage(getLocalStorage(), makeMissionProgressKey(item, progressKey), {})
}

import { useEffect, useMemo, useState } from 'react'
import { makeMissionProgressKey, parseMissionSteps, readStoredMissionProgress } from '../../utils/experienceRecords'
import { getLocalStorage, writeJsonStorage } from '../../utils/storage'

export function useMissionProgress(item, mission, progressKey = '') {
  const [progress, setProgress] = useState(() => readStoredMissionProgress(item, progressKey))
  const steps = useMemo(() => parseMissionSteps(mission), [mission])

  useEffect(() => {
    const timer = setTimeout(() => {
      setProgress(readStoredMissionProgress(item, progressKey))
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

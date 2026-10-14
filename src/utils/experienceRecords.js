import { getCourseItemId } from './course'
import { getDisplayCourseItemName } from './spotName'
import { getLocalStorage, readJsonStorage, readTextStorage } from './storage'

export function parseMissionSteps(mission = '') {
  const text = String(mission || '').trim()
  if (!text) return []

  const matches = [...text.matchAll(/(?:^|\n)\s*\d+\.\s*([\s\S]*?)(?=(?:\n\s*\d+\.\s*)|$)/g)]
  const steps = matches
    .map(match => match[1].trim())
    .filter(Boolean)

  return steps.length >= 2 ? steps : []
}

export function makeMissionProgressKey(item, progressKey = '') {
  if (progressKey) return `mission-progress:${progressKey}:${getCourseItemId(item)}`
  return `mission-progress-${getCourseItemId(item)}`
}

export function makeCourseAnswerKey(item, selectedSpot, selectedDate, progressKey = '') {
  if (progressKey) return `courseAnswer:${progressKey}:${getCourseItemId(item)}`
  return `courseAnswer:${selectedSpot?.name || 'unknown'}:${selectedDate?.baseYmd || 'no-date'}:${getCourseItemId(item)}`
}

export function readStoredMissionProgress(item, progressKey = '') {
  if (!item) return {}
  const progress = readJsonStorage(getLocalStorage(), makeMissionProgressKey(item, progressKey), {})
  return isPlainObject(progress) ? progress : {}
}

export function readStoredCourseAnswer(item, selectedSpot, selectedDate, progressKey = '') {
  if (!item) return ''

  try {
    return readTextStorage(getLocalStorage(), makeCourseAnswerKey(item, selectedSpot, selectedDate, progressKey))
  } catch {
    return ''
  }
}

export function collectExperienceRecords(trip) {
  if (!trip?.course?.length) return []

  const progressKey = trip.progressKey || ''

  return trip.course
    .map(item => makeExperienceRecord(item, trip, progressKey))
    .filter(Boolean)
}

function makeExperienceRecord(item, trip, progressKey) {
  const itemId = getCourseItemId(item)
  if (!itemId) return null

  const mission = getMissionText(item)
  const question = getQuestionText(item)
  const missionSteps = parseMissionSteps(mission)
  const missionProgress = readStoredMissionProgress(item, progressKey)
  const answer = readStoredCourseAnswer(item, trip.spot, trip.date, progressKey).trim()
  const hasMissionProgress = Object.keys(missionProgress).length > 0

  if (!mission && !question && !answer && !hasMissionProgress) return null

  return omitEmpty({
    itemId,
    spotName: getDisplayCourseItemName(item, trip.spot?.area) || item.rlteTatsNm || item.name || '',
    mission,
    missionSteps,
    missionProgress,
    question,
    answer,
    completedAt: item.completedAt,
  })
}

function getMissionText(item) {
  return String(item?.experienceContent?.mission || item?.mission || '').trim()
}

function getQuestionText(item) {
  return String(item?.experienceContent?.question || item?.question || '').trim()
}

function omitEmpty(record) {
  return Object.fromEntries(
    Object.entries(record).filter(([, value]) => {
      if (Array.isArray(value)) return value.length > 0
      if (isPlainObject(value)) return Object.keys(value).length > 0
      return value !== undefined && value !== null && value !== ''
    })
  )
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

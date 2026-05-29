import { SESSION_KEYS } from '../constants/sessionKeys'
import {
  getLocalStorage,
  getSessionStorage,
  readJsonStorage,
  readTextStorage,
  removeStorageItem,
  writeJsonStorage,
} from '../utils/storage'

const local = () => getLocalStorage()
const session = () => getSessionStorage()

export function createInitialTripState() {
  return {
    selectedRegion: readJsonStorage(local(), SESSION_KEYS.selectedRegion),
    selectedSpot: readJsonStorage(local(), SESSION_KEYS.selectedSpot),
    selectedDate: readJsonStorage(local(), SESSION_KEYS.selectedDate),
    selectedCourse: readJsonStorage(local(), SESSION_KEYS.selectedCourse, []),
    currentTrip: readJsonStorage(local(), SESSION_KEYS.currentTrip),
    currentIndex: readJsonStorage(local(), SESSION_KEYS.currentIndex, 0),
    savedTrips: readJsonStorage(local(), SESSION_KEYS.savedTrips, []),
    audioSpot: readJsonStorage(local(), SESSION_KEYS.audioSpot),
    audioKeyword: readTextStorage(session(), SESSION_KEYS.audioKeyword),
  }
}

export function persistJsonValue(key, value) {
  writeJsonStorage(local(), key, value)
}

export function removeLocalKeys(keys) {
  keys.forEach(key => removeStorageItem(local(), key))
}

export function removeSessionKeys(keys) {
  keys.forEach(key => removeStorageItem(session(), key))
}

export function normalizeSavedTrip(trip, fallbackCurrentIndex = 0) {
  const createdAt = new Date().toISOString()
  const isExistingSavedTrip = Boolean(trip?.id)
  const courseLength = trip?.course?.length || 0
  const indexSource = Number.isFinite(Number(trip?.currentIndex))
    ? Number(trip.currentIndex)
    : isExistingSavedTrip ? courseLength - 1 : fallbackCurrentIndex
  const currentIndex = normalizeCurrentIndex(indexSource, courseLength)
  const spots = (trip?.course || []).map(item => ({
    id: item.rlteTatsCd || item.rlteTatsNm,
    name: item.rlteTatsNm,
    category: item.rlteCtgryLclsNm,
    timeLabel: item.timeLabel,
  }))

  return {
    id: trip?.id || `trip-${Date.now()}`,
    title: trip?.title || trip?.spot?.name || spots[0]?.name || 'OdiTrail 여행',
    date: trip?.date?.baseYmd || trip?.date || '',
    spots,
    course: trip?.course || [],
    currentIndex,
    spot: trip?.spot || null,
    originalDate: trip?.date || null,
    completedAt: trip?.completedAt || createdAt,
    reflection: trip?.reflection || null,
    createdAt: trip?.createdAt || createdAt,
  }
}

export function getSavedTripResumeIndex(trip) {
  const courseLength = trip?.course?.length || 0
  if (!courseLength) return 0

  const index = Number(trip?.currentIndex)
  if (!Number.isFinite(index)) return courseLength - 1
  return normalizeCurrentIndex(index, courseLength)
}

function normalizeCurrentIndex(index, courseLength) {
  if (!courseLength) return 0
  if (!Number.isFinite(index)) return 0
  return Math.min(Math.max(index, 0), courseLength - 1)
}

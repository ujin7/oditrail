import { SESSION_KEYS } from '../constants/sessionKeys'
import { normalizeRegion } from '../data/regions'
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
    selectedRegion: normalizeRegion(readJsonStorage(local(), SESSION_KEYS.selectedRegion)),
    selectedSpot: readJsonStorage(local(), SESSION_KEYS.selectedSpot),
    selectedDate: readJsonStorage(local(), SESSION_KEYS.selectedDate),
    selectedCourse: readJsonStorage(local(), SESSION_KEYS.selectedCourse, []),
    currentTrip: readJsonStorage(local(), SESSION_KEYS.currentTrip),
    currentIndex: readJsonStorage(local(), SESSION_KEYS.currentIndex, 0),
    savedTrips: readJsonStorage(local(), SESSION_KEYS.savedTrips, []),
    accountSavedTrips: [],
    accountSavedTripsUserId: null,
    accountSavedTripsLoaded: false,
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
    experienceRecords: Array.isArray(trip?.experienceRecords) ? trip.experienceRecords : [],
    cloudId: trip?.cloudId,
    cloudUserId: trip?.cloudUserId,
    cloudUpdatedAt: trip?.cloudUpdatedAt,
    cloudSyncStatus: trip?.cloudSyncStatus,
    cloudSyncError: trip?.cloudSyncError,
    createdAt: trip?.createdAt || createdAt,
  }
}

export function createCurrentTrip(trip) {
  return {
    ...trip,
    startedAt: new Date().toISOString(),
    progressKey: makeTripProgressKey(),
    completedAt: null,
    reflection: null,
  }
}

export function createRestartedTripFromSavedTrip(trip) {
  if (!trip?.course?.length) return null

  return createCurrentTrip({
    course: trip.course,
    spot: trip.spot || null,
    date: getRestartTripDate(trip),
    localPlacesEnriched: Boolean(trip.localPlacesEnriched),
  })
}

function normalizeCurrentIndex(index, courseLength) {
  if (!courseLength) return 0
  if (!Number.isFinite(index)) return 0
  return Math.min(Math.max(index, 0), courseLength - 1)
}

function getRestartTripDate(trip) {
  if (trip?.originalDate) return trip.originalDate
  if (trip?.date?.baseYmd) return trip.date
  if (typeof trip?.date === 'string' && trip.date) return { baseYmd: trip.date }
  return null
}

function makeTripProgressKey() {
  return `trip-progress-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

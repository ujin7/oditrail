import { create } from 'zustand'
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

// Zustand persist middleware is intentionally not used here.
// The app already stores legacy keys such as selectedSpot/selectedCourse directly,
// so each setter writes to the same storage keys to keep existing journey restore behavior.
export const useTripStore = create(set => ({
  selectedRegion: readJsonStorage(local(), SESSION_KEYS.selectedRegion),
  selectedSpot: readJsonStorage(local(), SESSION_KEYS.selectedSpot),
  selectedDate: readJsonStorage(local(), SESSION_KEYS.selectedDate),
  selectedCourse: readJsonStorage(local(), SESSION_KEYS.selectedCourse, []),
  currentTrip: readJsonStorage(local(), SESSION_KEYS.currentTrip),
  currentIndex: readJsonStorage(local(), SESSION_KEYS.currentIndex, 0),
  savedTrips: readJsonStorage(local(), SESSION_KEYS.savedTrips, []),
  audioSpot: readJsonStorage(local(), SESSION_KEYS.audioSpot),
  audioKeyword: readTextStorage(session(), SESSION_KEYS.audioKeyword),

  setSelectedRegion: selectedRegion => {
    writeJsonStorage(local(), SESSION_KEYS.selectedRegion, selectedRegion)
    set({ selectedRegion })
  },
  setSelectedSpot: selectedSpot => {
    writeJsonStorage(local(), SESSION_KEYS.selectedSpot, selectedSpot)
    set({ selectedSpot })
  },
  setSelectedDate: selectedDate => {
    writeJsonStorage(local(), SESSION_KEYS.selectedDate, selectedDate)
    set({ selectedDate })
  },
  setSelectedCourse: selectedCourse => {
    writeJsonStorage(local(), SESSION_KEYS.selectedCourse, selectedCourse)
    set({ selectedCourse })
  },
  setCurrentTrip: currentTrip => {
    writeJsonStorage(local(), SESSION_KEYS.currentTrip, currentTrip)
    set({ currentTrip })
  },
  startTrip: currentTrip => {
    getTripState().setCurrentTrip(currentTrip)
    getTripState().setCurrentIndex(0)
  },
  setCurrentIndex: currentIndex => {
    writeJsonStorage(local(), SESSION_KEYS.currentIndex, currentIndex)
    set({ currentIndex })
  },
  goNextSpot: () => {
    const nextIndex = getTripState().currentIndex + 1
    getTripState().setCurrentIndex(nextIndex)
    return nextIndex
  },
  clearCurrentTrip: () => {
    removeStorageItem(local(), SESSION_KEYS.currentTrip)
    removeStorageItem(local(), SESSION_KEYS.currentIndex)
    set({ currentTrip: null, currentIndex: 0 })
  },
  saveTrip: trip => {
    const savedTrips = getTripState().savedTrips || []
    const nextTrip = normalizeSavedTrip(trip)
    const nextSavedTrips = [nextTrip, ...savedTrips.filter(item => item.id !== nextTrip.id)]

    writeJsonStorage(local(), SESSION_KEYS.savedTrips, nextSavedTrips)
    set({ savedTrips: nextSavedTrips })
    return nextTrip
  },
  removeSavedTrip: id => {
    const nextSavedTrips = (getTripState().savedTrips || []).filter(trip => trip.id !== id)
    writeJsonStorage(local(), SESSION_KEYS.savedTrips, nextSavedTrips)
    set({ savedTrips: nextSavedTrips })
  },
  getSavedTrip: id => {
    return (getTripState().savedTrips || []).find(trip => trip.id === id) || null
  },
  clearJourney: () => {
    removeStorageItem(local(), SESSION_KEYS.selectedSpot)
    removeStorageItem(local(), SESSION_KEYS.selectedDate)
    removeStorageItem(local(), SESSION_KEYS.selectedRegion)
    removeStorageItem(local(), SESSION_KEYS.selectedCourse)
    removeStorageItem(local(), SESSION_KEYS.currentTrip)
    removeStorageItem(local(), SESSION_KEYS.currentIndex)
    set({
      selectedSpot: null,
      selectedDate: null,
      selectedRegion: null,
      selectedCourse: [],
      currentTrip: null,
      currentIndex: 0,
    })
  },
  clearAudioSpot: () => {
    removeStorageItem(local(), SESSION_KEYS.audioSpot)
    set({ audioSpot: null })
  },
  clearAudioKeyword: () => {
    removeStorageItem(session(), SESSION_KEYS.audioKeyword)
    set({ audioKeyword: '' })
  },
}))

export function getTripState() {
  return useTripStore.getState()
}

function normalizeSavedTrip(trip) {
  const createdAt = new Date().toISOString()
  const isExistingSavedTrip = Boolean(trip?.id)
  const courseLength = trip?.course?.length || 0
  const currentIndex = normalizeCurrentIndex(
    Number.isFinite(Number(trip?.currentIndex))
      ? Number(trip.currentIndex)
      : isExistingSavedTrip ? courseLength - 1 : getTripState().currentIndex,
    courseLength
  )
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
    reflection: trip?.reflection || null,
    createdAt: trip?.createdAt || createdAt,
  }
}

function normalizeCurrentIndex(index, courseLength) {
  if (!courseLength) return 0
  if (!Number.isFinite(index)) return 0
  return Math.min(Math.max(index, 0), courseLength - 1)
}

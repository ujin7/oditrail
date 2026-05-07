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
  clearJourney: () => {
    removeStorageItem(local(), SESSION_KEYS.selectedSpot)
    removeStorageItem(local(), SESSION_KEYS.selectedDate)
    removeStorageItem(local(), SESSION_KEYS.selectedRegion)
    removeStorageItem(local(), SESSION_KEYS.selectedCourse)
    set({ selectedSpot: null, selectedDate: null, selectedRegion: null, selectedCourse: [] })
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

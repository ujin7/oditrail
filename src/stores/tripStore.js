import { create } from 'zustand'
import {
  getLocalStorage,
  getSessionStorage,
  readJsonStorage,
  readTextStorage,
  removeStorageItem,
  writeJsonStorage,
} from '../utils/storage'

const KEYS = {
  selectedRegion: 'selectedRegion',
  selectedSpot: 'selectedSpot',
  selectedDate: 'selectedDate',
  selectedCourse: 'selectedCourse',
  audioSpot: 'audioSpot',
  audioKeyword: 'audioKeyword',
}

const local = () => getLocalStorage()
const session = () => getSessionStorage()

export const useTripStore = create(set => ({
  selectedRegion: readJsonStorage(local(), KEYS.selectedRegion),
  selectedSpot: readJsonStorage(local(), KEYS.selectedSpot),
  selectedDate: readJsonStorage(local(), KEYS.selectedDate),
  selectedCourse: readJsonStorage(local(), KEYS.selectedCourse, []),
  audioSpot: readJsonStorage(local(), KEYS.audioSpot),
  audioKeyword: readTextStorage(session(), KEYS.audioKeyword),

  setSelectedRegion: selectedRegion => {
    writeJsonStorage(local(), KEYS.selectedRegion, selectedRegion)
    set({ selectedRegion })
  },
  setSelectedSpot: selectedSpot => {
    writeJsonStorage(local(), KEYS.selectedSpot, selectedSpot)
    set({ selectedSpot })
  },
  setSelectedDate: selectedDate => {
    writeJsonStorage(local(), KEYS.selectedDate, selectedDate)
    set({ selectedDate })
  },
  setSelectedCourse: selectedCourse => {
    writeJsonStorage(local(), KEYS.selectedCourse, selectedCourse)
    set({ selectedCourse })
  },
  clearJourney: () => {
    removeStorageItem(local(), KEYS.selectedSpot)
    removeStorageItem(local(), KEYS.selectedDate)
    removeStorageItem(local(), KEYS.selectedRegion)
    removeStorageItem(local(), KEYS.selectedCourse)
    set({ selectedSpot: null, selectedDate: null, selectedRegion: null, selectedCourse: [] })
  },
  clearAudioSpot: () => {
    removeStorageItem(local(), KEYS.audioSpot)
    set({ audioSpot: null })
  },
  clearAudioKeyword: () => {
    removeStorageItem(session(), KEYS.audioKeyword)
    set({ audioKeyword: '' })
  },
}))

export function getTripState() {
  return useTripStore.getState()
}

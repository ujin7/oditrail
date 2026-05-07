import { SESSION_KEYS } from '../constants/sessionKeys'
import { getTripState } from '../stores/tripStore'
import { getLocalStorage, readJsonStorage, removeStorageItem, writeJsonStorage } from './storage'

export function readSession(key) {
  return readJsonStorage(getLocalStorage(), key)
}

export function writeSession(key, value) {
  const store = getTripState()

  if (key === SESSION_KEYS.selectedRegion) return store.setSelectedRegion(value)
  if (key === SESSION_KEYS.selectedSpot) return store.setSelectedSpot(value)
  if (key === SESSION_KEYS.selectedDate) return store.setSelectedDate(value)
  if (key === SESSION_KEYS.selectedCourse) return store.setSelectedCourse(value)
  if (key === SESSION_KEYS.currentTrip) return store.startTrip(value)
  if (key === SESSION_KEYS.currentIndex) return store.setCurrentIndex(value)

  writeJsonStorage(getLocalStorage(), key, value)
}

export function removeSession(key) {
  if (key === SESSION_KEYS.audioSpot) return getTripState().clearAudioSpot()
  removeStorageItem(getLocalStorage(), key)
}

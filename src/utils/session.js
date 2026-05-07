import { getTripState } from '../stores/tripStore'
import { getLocalStorage, readJsonStorage, removeStorageItem, writeJsonStorage } from './storage'

export function readSession(key) {
  return readJsonStorage(getLocalStorage(), key)
}

export function writeSession(key, value) {
  const store = getTripState()

  if (key === 'selectedRegion') return store.setSelectedRegion(value)
  if (key === 'selectedSpot') return store.setSelectedSpot(value)
  if (key === 'selectedDate') return store.setSelectedDate(value)
  if (key === 'selectedCourse') return store.setSelectedCourse(value)

  writeJsonStorage(getLocalStorage(), key, value)
}

export function removeSession(key) {
  if (key === 'audioSpot') return getTripState().clearAudioSpot()
  if (['selectedSpot', 'selectedDate', 'selectedRegion'].includes(key)) {
    return getTripState().clearJourney()
  }
  removeStorageItem(getLocalStorage(), key)
}

import { create } from 'zustand'
import { SESSION_KEYS } from '../constants/sessionKeys'
import { normalizeRegion } from '../data/regions'
import {
  createInitialTripState,
  createCurrentTrip,
  createRestartedTripFromSavedTrip,
  normalizeSavedTrip,
  persistJsonValue,
  removeLocalKeys,
  removeSessionKeys,
} from './tripStoreHelpers'

// Zustand persist middleware is intentionally not used here.
// The app already stores legacy keys such as selectedSpot/selectedCourse directly,
// so each setter writes to the same storage keys to keep existing journey restore behavior.
export const useTripStore = create((set, get) => ({
  ...createInitialTripState(),
  setSelectedRegion: selectedRegion => {
    const nextRegion = normalizeRegion(selectedRegion)
    persistJsonValue(SESSION_KEYS.selectedRegion, nextRegion)
    set({ selectedRegion: nextRegion })
  },
  setSelectedSpot: selectedSpot => {
    persistJsonValue(SESSION_KEYS.selectedSpot, selectedSpot)
    set({ selectedSpot })
  },
  setSelectedDate: selectedDate => {
    persistJsonValue(SESSION_KEYS.selectedDate, selectedDate)
    set({ selectedDate })
  },
  setSelectedCourse: selectedCourse => {
    persistJsonValue(SESSION_KEYS.selectedCourse, selectedCourse)
    set({ selectedCourse })
  },
  setCurrentTrip: currentTrip => {
    persistJsonValue(SESSION_KEYS.currentTrip, currentTrip)
    set({ currentTrip })
  },
  startTrip: currentTrip => {
    getTripState().setCurrentTrip(createCurrentTrip(currentTrip))
    getTripState().setCurrentIndex(0)
  },
  setCurrentIndex: currentIndex => {
    persistJsonValue(SESSION_KEYS.currentIndex, currentIndex)
    set({ currentIndex })
  },
  goNextSpot: () => {
    const nextIndex = get().currentIndex + 1
    getTripState().setCurrentIndex(nextIndex)
    return nextIndex
  },
  reopenSavedTrip: trip => {
    if (!trip?.course?.length) return null

    const nextTrip = createRestartedTripFromSavedTrip(trip)
    getTripState().setCurrentTrip(nextTrip)
    getTripState().setCurrentIndex(0)
    return 0
  },
  clearCurrentTrip: () => {
    removeLocalKeys([SESSION_KEYS.currentTrip, SESSION_KEYS.currentIndex])
    set({ currentTrip: null, currentIndex: 0 })
  },
  saveTrip: trip => {
    const savedTrips = get().savedTrips || []
    const nextTrip = normalizeSavedTrip(trip, get().currentIndex)
    const nextSavedTrips = [nextTrip, ...savedTrips.filter(item => item.id !== nextTrip.id)]

    persistJsonValue(SESSION_KEYS.savedTrips, nextSavedTrips)
    set({ savedTrips: nextSavedTrips })
    return nextTrip
  },
  setAccountSavedTrips: (userId, trips = []) => {
    set({
      accountSavedTrips: trips.map(trip => normalizeSavedTrip(trip)),
      accountSavedTripsUserId: userId || null,
      accountSavedTripsLoaded: true,
    })
  },
  upsertAccountSavedTrip: trip => {
    const nextTrip = normalizeSavedTrip(trip)
    const accountSavedTrips = get().accountSavedTrips || []
    set({
      accountSavedTrips: [
        nextTrip,
        ...accountSavedTrips.filter(item => item.id !== nextTrip.id),
      ],
      accountSavedTripsLoaded: true,
    })
    return nextTrip
  },
  removeAccountSavedTrip: id => {
    set({
      accountSavedTrips: (get().accountSavedTrips || []).filter(trip => trip.id !== id),
      accountSavedTripsLoaded: true,
    })
  },
  clearAccountSavedTrips: () => {
    set({
      accountSavedTrips: [],
      accountSavedTripsUserId: null,
      accountSavedTripsLoaded: false,
    })
  },
  removeSavedTrip: id => {
    const nextSavedTrips = (get().savedTrips || []).filter(trip => trip.id !== id)
    persistJsonValue(SESSION_KEYS.savedTrips, nextSavedTrips)
    set({ savedTrips: nextSavedTrips })
  },
  getSavedTrip: id => {
    return (get().savedTrips || []).find(trip => trip.id === id) || null
  },
  clearJourney: () => {
    removeLocalKeys([
      SESSION_KEYS.selectedSpot,
      SESSION_KEYS.selectedDate,
      SESSION_KEYS.selectedRegion,
      SESSION_KEYS.selectedCourse,
      SESSION_KEYS.currentTrip,
      SESSION_KEYS.currentIndex,
    ])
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
    removeLocalKeys([SESSION_KEYS.audioSpot])
    set({ audioSpot: null })
  },
  clearAudioKeyword: () => {
    removeSessionKeys([SESSION_KEYS.audioKeyword])
    set({ audioKeyword: '' })
  },
}))

export function getTripState() {
  return useTripStore.getState()
}

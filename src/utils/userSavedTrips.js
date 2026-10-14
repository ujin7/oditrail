import { supabase } from '../lib/supabase'
import { getImageUrl } from './audioUrl'
import { getDisplayCourseItemName, getDisplaySpotName } from './spotName'
import { getLocalStorage, readJsonStorage, writeJsonStorage } from './storage'

const TABLE_NAME = 'user_saved_trips'

export function readCachedUserSavedTrips(userId) {
  if (!userId) return []
  return readJsonStorage(getLocalStorage(), makeUserSavedTripsCacheKey(userId), [])
}

export function cacheUserSavedTrip(userId, trip) {
  if (!userId || !trip?.id) return trip

  const trips = readCachedUserSavedTrips(userId)
  const nextTrips = [trip, ...trips.filter(item => item.id !== trip.id)]
  writeJsonStorage(getLocalStorage(), makeUserSavedTripsCacheKey(userId), nextTrips)
  return trip
}

export function removeCachedUserSavedTrip(userId, tripId) {
  if (!userId || !tripId) return

  const trips = readCachedUserSavedTrips(userId)
  writeJsonStorage(getLocalStorage(), makeUserSavedTripsCacheKey(userId), trips.filter(item => item.id !== tripId))
}

export function mergeCachedAndCloudTrips(userId, cloudTrips = []) {
  const cachedTrips = readCachedUserSavedTrips(userId)
  return [
    ...cloudTrips,
    ...cachedTrips
      .filter(cachedTrip => !cloudTrips.some(cloudTrip => cloudTrip.id === cachedTrip.id))
      .map(trip => ({ ...trip, cloudSyncStatus: trip.cloudSyncStatus || 'pending' })),
  ]
}

export async function listUserSavedTrips(userId) {
  assertCloudReady(userId)

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return (data || []).map(mapRowToSavedTrip).filter(Boolean)
}

export async function getUserSavedTrip(userId, localId) {
  assertCloudReady(userId)
  if (!localId) return null

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('user_id', userId)
    .eq('local_id', localId)
    .is('deleted_at', null)
    .maybeSingle()

  if (error) throw error
  return data ? mapRowToSavedTrip(data) : null
}

export async function upsertUserSavedTrip(userId, trip) {
  assertCloudReady(userId)

  await assertTripCanBeWritten(userId, trip)

  const payload = makeUserSavedTripPayload(userId, trip)
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .upsert(payload, { onConflict: 'user_id,local_id' })
    .select('*')
    .single()

  if (error) throw error
  removeCachedUserSavedTrip(userId, trip.id)
  return mapRowToSavedTrip(data)
}

export async function backupUserSavedTrips(userId, trips = []) {
  assertCloudReady(userId)

  const candidateTrips = trips
    .filter(trip => trip?.id)

  if (candidateTrips.length === 0) return []

  const existingRows = await findExistingRowsByLocalId(userId, candidateTrips.map(trip => trip.id))
  candidateTrips.forEach(trip => {
    if (existingRows.get(trip.id)?.deleted_at) {
      removeCachedUserSavedTrip(userId, trip.id)
    }
  })
  const payload = candidateTrips
    .filter(trip => canTripBeWritten(existingRows.get(trip.id), trip))
    .map(trip => makeUserSavedTripPayload(userId, trip))

  if (payload.length === 0) return []

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .upsert(payload, { onConflict: 'user_id,local_id' })
    .select('*')

  if (error) throw error
  payload.forEach(trip => removeCachedUserSavedTrip(userId, trip.local_id))
  return (data || []).map(mapRowToSavedTrip).filter(Boolean)
}

async function assertTripCanBeWritten(userId, trip) {
  if (!trip?.id) return

  const existingRows = await findExistingRowsByLocalId(userId, [trip.id])
  const existingRow = existingRows.get(trip.id)

  if (!canTripBeWritten(existingRow, trip)) {
    if (existingRow?.deleted_at) {
      removeCachedUserSavedTrip(userId, trip.id)
      throw new Error('이미 삭제된 여행 기록이라 다시 저장하지 않았어요.')
    }

    throw new Error('다른 기기에서 더 최근에 수정된 여행 기록이 있어 덮어쓰지 않았어요.')
  }
}

async function findExistingRowsByLocalId(userId, localIds) {
  if (localIds.length === 0) return new Map()

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('local_id, updated_at, deleted_at')
    .eq('user_id', userId)
    .in('local_id', localIds)

  if (error) throw error
  return new Map((data || []).map(row => [row.local_id, row]))
}

function canTripBeWritten(existingRow, trip) {
  if (!existingRow) return true
  if (existingRow.deleted_at) return false

  return !isRemoteNewer(existingRow, trip)
}

function isRemoteNewer(existingRow, trip) {
  if (!existingRow?.updated_at) return false

  const remoteUpdatedAt = Date.parse(existingRow.updated_at)
  const localBaseUpdatedAt = Date.parse(trip?.cloudUpdatedAt || trip?.updatedAt || '')

  if (!Number.isFinite(remoteUpdatedAt)) return false
  if (!Number.isFinite(localBaseUpdatedAt)) return true

  return remoteUpdatedAt > localBaseUpdatedAt
}

export async function softDeleteUserSavedTrip(userId, tripId) {
  assertCloudReady(userId)
  if (!tripId) return null

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update({ deleted_at: new Date().toISOString() })
    .eq('user_id', userId)
    .eq('local_id', tripId)
    .select('*')
    .maybeSingle()

  if (error) throw error
  return data ? mapRowToSavedTrip(data) : null
}

function makeUserSavedTripPayload(userId, trip) {
  if (!trip?.id) throw new Error('저장할 여행 ID가 없습니다.')

  const course = trip.course || []
  const region = getTripRegion(trip)
  const tripData = makeStoredTripData(trip)

  return {
    user_id: userId,
    local_id: trip.id,
    title: trip.title || getDisplaySpotName(trip.spot?.name || course[0]?.rlteTatsNm || 'OdiTrail 여행', region),
    date: getTripDate(trip),
    region,
    thumbnail_url: trip.thumbnail_url || trip.thumbnailUrl || getImageUrl(course[0]) || null,
    trip_data: tripData,
    deleted_at: null,
  }
}

function makeStoredTripData(trip) {
  const tripData = {
    ...trip,
    id: trip.id,
  }

  delete tripData.cloudId
  delete tripData.cloudUserId
  delete tripData.cloudUpdatedAt
  delete tripData.cloudSyncStatus
  delete tripData.cloudSyncError

  return tripData
}

function mapRowToSavedTrip(row) {
  const trip = row?.trip_data
  if (!trip || typeof trip !== 'object') return null

  return {
    ...trip,
    id: row.local_id || trip.id,
    title: trip.title || row.title,
    date: trip.date || row.date || '',
    cloudId: row.id,
    cloudUserId: row.user_id,
    cloudUpdatedAt: row.updated_at,
    cloudSyncStatus: 'synced',
  }
}

function getTripDate(trip) {
  if (typeof trip?.date === 'string') return trip.date
  return trip?.date?.baseYmd || trip?.originalDate?.baseYmd || ''
}

function getTripRegion(trip) {
  const course = trip?.course || []
  return trip?.region?.name ||
    trip?.region ||
    trip?.spot?.area ||
    trip?.spot?.areaName ||
    trip?.spot?.region ||
    trip?.spot?.addr1 ||
    getDisplayCourseItemName(course[0]) ||
    ''
}

function assertCloudReady(userId) {
  if (!supabase) throw new Error('Supabase 설정이 없어 계정 저장을 사용할 수 없습니다.')
  if (!userId) throw new Error('로그인한 사용자 정보를 확인할 수 없습니다.')
}

function makeUserSavedTripsCacheKey(userId) {
  return `userSavedTrips:${userId}`
}

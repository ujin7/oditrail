import { supabase } from '../lib/supabase'
import { getImageUrl } from './audioUrl'
import { getDisplayCourseItemName, getDisplaySpotName } from './spotName'

export async function createSharedTrip(trip) {
  if (!supabase) throw new Error('Supabase 설정이 없어 공유 여행을 저장하지 못했습니다.')
  if (!trip?.course?.length) throw new Error('공유할 코스가 없습니다.')

  const payload = makeSharedTripPayload(trip)
  const { data, error } = await supabase
    .from('shared_trips')
    .insert(payload)
    .select('id')
    .single()

  if (error) throw error
  if (!data?.id) throw new Error('공유 여행 ID를 생성하지 못했습니다.')

  return data.id
}

export async function getSharedTrip(id) {
  if (!supabase || !id) return null

  const { data, error } = await supabase
    .from('shared_trips')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data || null
}

function makeSharedTripPayload(trip) {
  const course = trip.course || []
  const spots = course.map((item, index) => ({
    id: item.rlteTatsCd || item.id || `${item.rlteTatsNm || item.name}-${index}`,
    name: getDisplayCourseItemName(item, getTripRegion(trip)) || item.rlteTatsNm || item.name || '이름 없는 장소',
    category: item.rlteCtgryLclsNm || item.category || '',
    timeLabel: item.timeLabel || '',
    order: item.order || index + 1,
  }))

  return {
    title: trip.title || getDisplaySpotName(trip.spot?.name || spots[0]?.name || 'OdiTrail 여행 코스', getTripRegion(trip)),
    date: getTripDate(trip),
    region: getTripRegion(trip),
    spots,
    course,
    thumbnail_url: trip.thumbnail_url || trip.thumbnailUrl || getImageUrl(course[0]) || null,
  }
}

function getTripDate(trip) {
  if (typeof trip.date === 'string') return trip.date
  return trip.date?.baseYmd || trip.originalDate?.baseYmd || ''
}

function getTripRegion(trip) {
  return trip.region?.name || trip.region || trip.spot?.areaName || trip.spot?.region || trip.spot?.addr1 || ''
}

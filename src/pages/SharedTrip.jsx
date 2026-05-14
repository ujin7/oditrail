import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getImageUrl } from '../utils/audioUrl'
import { getSharedTrip } from '../utils/sharedTrips'

export default function SharedTrip() {
  const { id } = useParams()
  const [trip, setTrip] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let alive = true

    async function loadSharedTrip() {
      try {
        setLoading(true)
        const data = await getSharedTrip(id)
        if (!alive) return

        setTrip(data)
        setNotFound(!data)
      } catch {
        if (!alive) return
        setNotFound(true)
      } finally {
        if (alive) setLoading(false)
      }
    }

    loadSharedTrip()

    return () => {
      alive = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-7xl lg:px-8 lg:py-8 lg:pb-12">
        <div className="bg-emerald-700 text-white px-5 pt-12 pb-6 lg:rounded-[32px] lg:px-10 lg:pb-10 lg:pt-12 lg:shadow-sm">
          <h1 className="text-2xl font-bold">공유 여행</h1>
        </div>
        <div className="mt-10 px-5 text-center lg:px-0">
          <p className="text-sm text-gray-400">공유된 여행을 불러오고 있어요.</p>
        </div>
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-7xl lg:px-8 lg:py-8 lg:pb-12">
        <div className="bg-emerald-700 text-white px-5 pt-12 pb-6 lg:rounded-[32px] lg:px-10 lg:pb-10 lg:pt-12 lg:shadow-sm">
          <h1 className="text-2xl font-bold">공유 여행</h1>
        </div>
        <div className="mt-10 px-5 text-center lg:px-0">
          <p className="text-gray-500">공유된 여행을 찾을 수 없습니다</p>
        </div>
      </div>
    )
  }

  const spots = trip.spots || []
  const imageUrl = trip.thumbnail_url || getImageUrl(trip.course?.[0])

  return (
    <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-7xl lg:px-8 lg:py-8 lg:pb-12">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6 lg:rounded-[32px] lg:px-10 lg:pb-10 lg:pt-12 lg:shadow-sm">
        <p className="text-emerald-200 text-sm">OdiTrail 공유 코스</p>
        <h1 className="text-2xl font-bold mt-1">{trip.title}</h1>
        <div className="flex flex-wrap gap-2 text-xs text-emerald-100 mt-3">
          {trip.date && <span>{trip.date}</span>}
          {trip.region && <span>{trip.region}</span>}
          <span>총 {spots.length}곳</span>
        </div>
      </div>

      <div className="mt-5 px-5 lg:px-0">
        {imageUrl && (
          <img
            src={imageUrl}
            alt=""
            className="w-full aspect-video object-cover rounded-xl bg-gray-100"
          />
        )}

        <div className="mt-6">
          <p className="text-sm font-semibold text-gray-500 mb-3">장소 목록</p>
          <div className="flex flex-col gap-2">
            {spots.map((spot, index) => (
              <div key={spot.id || `${spot.name}-${index}`} className="border border-gray-100 rounded-xl px-4 py-3">
                <p className="text-sm font-semibold text-gray-800">{index + 1}. {spot.name}</p>
                {spot.timeLabel && <p className="text-xs text-gray-400 mt-1">{spot.timeLabel}</p>}
                {spot.category && <p className="text-xs text-gray-400 mt-1">{spot.category}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

import { useNavigate, useParams } from 'react-router-dom'
import { useTripStore } from '../stores/tripStore'

export default function SavedTripDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const getSavedTrip = useTripStore(state => state.getSavedTrip)
  const removeSavedTrip = useTripStore(state => state.removeSavedTrip)
  const setCurrentTrip = useTripStore(state => state.setCurrentTrip)
  const setCurrentIndex = useTripStore(state => state.setCurrentIndex)
  const trip = getSavedTrip(id)

  function handleReopen() {
    if (!trip?.course?.length) return
    setCurrentTrip(trip)
    setCurrentIndex(0)
    navigate('/course-spot/0')
  }

  function handleRemove() {
    if (!trip) return
    removeSavedTrip(trip.id)
    navigate('/saved')
  }

  if (!trip) {
    return (
      <div className="pb-20">
        <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
          <button onClick={() => navigate('/saved')} className="text-emerald-300 text-sm mb-2">
            뒤로
          </button>
          <h1 className="text-2xl font-bold">저장된 여행</h1>
        </div>
        <div className="px-5 mt-10 text-center">
          <p className="text-gray-500">저장된 여행 기록을 찾지 못했습니다.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <button onClick={() => navigate('/saved')} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">{trip.title}</h1>
        {trip.date && <p className="text-emerald-200 text-sm mt-1">{trip.date}</p>}
      </div>

      <div className="px-5 mt-6">
        <p className="text-sm text-gray-500 mb-3">총 {trip.spots.length}곳</p>
        <div className="flex flex-col gap-2">
          {trip.spots.map((spot, index) => (
            <div key={spot.id || `${spot.name}-${index}`} className="border border-gray-100 rounded-xl px-4 py-3">
              <p className="text-sm font-semibold text-gray-800">{index + 1}. {spot.name}</p>
              {spot.timeLabel && <p className="text-xs text-gray-400 mt-1">{spot.timeLabel}</p>}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 mt-6">
          <button
            onClick={handleReopen}
            disabled={!trip.course?.length}
            className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold text-sm disabled:opacity-40"
          >
            여행 다시 열기
          </button>
          <button
            onClick={handleRemove}
            className="w-full bg-white border border-gray-200 text-red-400 py-3 rounded-xl font-bold text-sm"
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  )
}

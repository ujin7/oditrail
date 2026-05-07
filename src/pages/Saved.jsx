import { useNavigate } from 'react-router-dom'
import { useTripStore } from '../stores/tripStore'

export default function Saved() {
  const navigate = useNavigate()
  const savedTrips = useTripStore(state => state.savedTrips || [])
  const getSavedTrip = useTripStore(state => state.getSavedTrip)
  const removeSavedTrip = useTripStore(state => state.removeSavedTrip)
  const setCurrentTrip = useTripStore(state => state.setCurrentTrip)
  const setCurrentIndex = useTripStore(state => state.setCurrentIndex)

  function handleOpenTrip(id) {
    if (!getSavedTrip(id)) return
    navigate(`/saved/${id}`)
  }

  function handleReopenTrip(id) {
    const savedTrip = getSavedTrip(id)
    if (!savedTrip?.course?.length) return
    setCurrentTrip(savedTrip)
    setCurrentIndex(0)
    navigate('/course-spot/0')
  }

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <h1 className="text-2xl font-bold">저장된 여행</h1>
      </div>
      <div className="px-5 mt-6">
        {savedTrips.length === 0 ? (
          <p className="text-gray-500 text-center mt-10">아직 저장된 여행 기록이 없습니다</p>
        ) : (
          <div className="flex flex-col gap-3">
            {savedTrips.map(trip => (
              <div key={trip.id} className="border border-gray-100 rounded-2xl px-4 py-4">
                <button onClick={() => handleOpenTrip(trip.id)} className="w-full text-left">
                  <p className="font-bold text-gray-800">{trip.title}</p>
                  <p className="text-sm text-gray-500 mt-1">총 {trip.spots.length}곳</p>
                  {trip.date && <p className="text-xs text-gray-400 mt-1">{trip.date}</p>}
                </button>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => handleOpenTrip(trip.id)}
                    className="text-xs text-emerald-600 font-semibold"
                  >
                    상세 보기
                  </button>
                  <button
                    onClick={() => handleReopenTrip(trip.id)}
                    className="text-xs text-gray-400 font-semibold"
                  >
                    여행 다시 열기
                  </button>
                  <button
                    onClick={() => removeSavedTrip(trip.id)}
                    className="text-xs text-red-400 font-semibold ml-auto"
                  >
                    삭제
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

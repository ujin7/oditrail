import { useNavigate } from 'react-router-dom'
import { useTripStore } from '../stores/tripStore'

export default function JourneySummary() {
  const navigate = useNavigate()
  const currentTrip = useTripStore(state => state.currentTrip)
  const clearCurrentTrip = useTripStore(state => state.clearCurrentTrip)
  const saveTrip = useTripStore(state => state.saveTrip)
  const course = currentTrip?.course || []

  function handleSaveTrip() {
    if (!currentTrip) return
    saveTrip(currentTrip)
    clearCurrentTrip()
    navigate('/saved')
  }

  function handleHome() {
    clearCurrentTrip()
    navigate('/')
  }

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <h1 className="text-2xl font-bold">여행 완료</h1>
      </div>

      <div className="px-5 mt-10 text-center">
        <p className="text-xl font-bold text-gray-800">여행이 완료되었습니다</p>
        <p className="text-sm text-gray-400 mt-2">총 방문 장소 수: {course.length}</p>

        <div className="text-left mt-6">
          <p className="text-sm font-semibold text-gray-500 mb-3">방문한 관광지 목록</p>
          <div className="flex flex-col gap-2">
            {course.map((item, index) => (
              <div key={item.rlteTatsCd || `${item.rlteTatsNm}-${index}`} className="border border-gray-100 rounded-xl px-4 py-3">
                <p className="text-sm font-semibold text-gray-800">{index + 1}. {item.rlteTatsNm}</p>
                {item.timeLabel && <p className="text-xs text-gray-400 mt-1">{item.timeLabel}</p>}
              </div>
            ))}
            {course.length === 0 && (
              <p className="text-sm text-gray-400 text-center">방문 기록이 없습니다.</p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-6">
          <button
            onClick={handleSaveTrip}
            disabled={!currentTrip}
            className="w-full bg-white border border-gray-200 text-gray-600 py-3 rounded-xl font-bold text-sm disabled:opacity-40"
          >
            나의 여행 기록에 저장하기
          </button>
          <button className="w-full bg-white border border-gray-200 text-gray-600 py-3 rounded-xl font-bold text-sm">
            공유하기
          </button>
        </div>

        <button
          onClick={handleHome}
          className="w-full bg-emerald-600 text-white px-5 py-3 rounded-xl font-bold text-sm mt-5"
        >
          홈으로 돌아가기
        </button>
      </div>
    </div>
  )
}

import { useNavigate } from 'react-router-dom'
import { useTripStore } from '../stores/tripStore'

export default function Journey() {
  const navigate = useNavigate()
  const currentTrip = useTripStore(state => state.currentTrip)
  const currentIndex = useTripStore(state => state.currentIndex)
  const course = currentTrip?.course || []
  const currentItem = course[currentIndex]
  const resumeIndex = Math.min(currentIndex, Math.max(course.length - 1, 0))

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <button onClick={() => navigate('/')} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">여정</h1>
        <p className="text-emerald-200 text-sm mt-1">현재 진행 중인 코스를 이어갈 수 있어요.</p>
      </div>

      <div className="px-5 mt-10">
        {currentTrip && course.length > 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl px-5 py-5 shadow-sm">
            <p className="text-xs text-gray-400">진행 중인 여행</p>
            <h2 className="text-xl font-bold text-gray-800 mt-1">{currentTrip.spot?.name}</h2>
            <p className="text-sm text-gray-500 mt-1">
              {Math.min(currentIndex + 1, course.length)} / {course.length}
              {currentItem ? ` · ${currentItem.rlteTatsNm}` : ''}
            </p>
            <button
              onClick={() => navigate(`/course-spot/${resumeIndex}`)}
              className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold text-sm mt-5"
            >
              여행 이어가기
            </button>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-gray-600 font-semibold">진행 중인 여행이 없습니다.</p>
            <p className="text-gray-400 text-sm mt-2">코스를 확정하면 이곳에서 이어볼 수 있어요.</p>
            <button
              onClick={() => navigate('/')}
              className="bg-emerald-600 text-white px-5 py-3 rounded-xl font-bold text-sm mt-5"
            >
              홈으로 가기
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

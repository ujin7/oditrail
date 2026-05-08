import { useNavigate } from 'react-router-dom'
import { useTripStore } from '../stores/tripStore'
import { formatDateYmd } from '../utils/congestion'
import { getCourseCategoryLabel } from '../utils/course'

export default function Journey() {
  const navigate = useNavigate()
  const currentTrip = useTripStore(state => state.currentTrip)
  const currentIndex = useTripStore(state => state.currentIndex)
  const course = currentTrip?.course || []
  const safeIndex = clampIndex(currentIndex, course.length)
  const currentItem = course[safeIndex]
  const nextItem = course[safeIndex + 1]
  const progressCount = course.length ? Math.min(safeIndex + 1, course.length) : 0
  const progressPercent = course.length ? Math.round((progressCount / course.length) * 100) : 0

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <button onClick={() => navigate('/')} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">여행</h1>
        <p className="text-emerald-200 text-sm mt-1">진행 중인 코스를 이어갈 수 있어요.</p>
      </div>

      <div className="px-5 mt-6">
        {currentTrip && course.length > 0 ? (
          <>
            <section className="bg-white border border-gray-100 rounded-2xl px-5 py-5 shadow-sm">
              <p className="text-xs text-gray-400">진행 중인 여행</p>
              <h2 className="text-xl font-bold text-gray-800 mt-1">
                {currentTrip.spot?.name || currentItem?.rlteTatsNm || 'OdiTrail 여행'}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {getTripMeta(currentTrip)}
              </p>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                  <span>{progressCount} / {course.length} 진행 중</span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <button
                onClick={() => navigate(`/course-spot/${safeIndex}`)}
                className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold text-sm mt-5"
              >
                이어서 여행하기
              </button>
            </section>

            <div className="grid grid-cols-1 gap-3 mt-5">
              <JourneyFocusCard label="현재 장소" item={currentItem} tone="current" />
              <JourneyFocusCard label="다음 장소" item={nextItem} tone="next" />
            </div>

            <section className="mt-6">
              <p className="text-sm font-semibold text-gray-500 mb-3">코스 전체 보기</p>
              <div className="flex flex-col gap-2">
                {course.map((item, index) => (
                  <button
                    key={item.rlteTatsCd || `${item.rlteTatsNm}-${index}`}
                    onClick={() => navigate(`/course-spot/${index}`)}
                    className="border border-gray-100 rounded-xl px-4 py-3 text-left bg-white"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {index + 1}. {item.rlteTatsNm}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {item.timeLabel || getCourseCategoryLabel(item.rlteCtgryLclsNm)}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-semibold shrink-0 ${getStepTone(index, safeIndex)}`}>
                        {getStepLabel(index, safeIndex)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : (
          <EmptyJourney onDateSearch={() => navigate('/date-search')} onRegionSelect={() => navigate('/region-select')} />
        )}
      </div>
    </div>
  )
}

function JourneyFocusCard({ label, item, tone }) {
  if (!item) {
    return (
      <section className="bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4">
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm font-semibold text-gray-500 mt-1">남은 장소가 없습니다.</p>
      </section>
    )
  }

  const toneClass = tone === 'current' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'

  return (
    <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-gray-400">{label}</p>
          <p className="text-base font-bold text-gray-800 mt-1">{item.rlteTatsNm}</p>
          <p className="text-xs text-gray-400 mt-1">
            {item.timeLabel || getCourseCategoryLabel(item.rlteCtgryLclsNm)}
          </p>
        </div>
        <span className={`text-xs px-2 py-1 rounded-full font-semibold shrink-0 ${toneClass}`}>
          {tone === 'current' ? '진행중' : '다음'}
        </span>
      </div>
    </section>
  )
}

function EmptyJourney({ onDateSearch, onRegionSelect }) {
  return (
    <div className="text-center">
      <div className="border border-gray-100 rounded-2xl px-5 py-8">
        <p className="text-gray-700 font-bold">진행 중인 여행이 없습니다</p>
        <p className="text-gray-400 text-sm mt-2">코스를 확정하면 이곳에서 이어볼 수 있어요.</p>
      </div>
      <div className="flex flex-col gap-2 mt-5">
        <button
          onClick={onDateSearch}
          className="w-full bg-emerald-600 text-white px-5 py-3 rounded-xl font-bold text-sm"
        >
          혼잡도 기반 추천 시작하기
        </button>
        <button
          onClick={onRegionSelect}
          className="w-full bg-white border border-gray-200 text-gray-600 px-5 py-3 rounded-xl font-bold text-sm"
        >
          원하는 관광지 직접 선택하기
        </button>
      </div>
    </div>
  )
}

function getTripMeta(trip) {
  const parts = [
    trip.spot?.area,
    trip.date?.baseYmd ? formatDateYmd(trip.date.baseYmd) : '',
  ].filter(Boolean)

  return parts.length ? parts.join(' · ') : '현재 진행 중'
}

function clampIndex(index, length) {
  if (!length) return 0
  const number = Number(index)
  if (!Number.isFinite(number)) return 0
  return Math.min(Math.max(number, 0), length - 1)
}

function getStepLabel(index, currentIndex) {
  if (index < currentIndex) return '완료'
  if (index === currentIndex) return '현재'
  if (index === currentIndex + 1) return '다음'
  return '예정'
}

function getStepTone(index, currentIndex) {
  if (index < currentIndex) return 'bg-gray-100 text-gray-400'
  if (index === currentIndex) return 'bg-emerald-50 text-emerald-700'
  if (index === currentIndex + 1) return 'bg-sky-50 text-sky-600'
  return 'bg-gray-100 text-gray-500'
}

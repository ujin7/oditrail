import { useNavigate } from 'react-router-dom'
import { PageContent, PageHeader, PageShell } from '../components/layout'
import { useTripStore } from '../stores/tripStore'
import { getTripDisplaySummary } from '../utils/tripSummary'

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
    const nextIndex = getSavedTripIndex(savedTrip)
    setCurrentTrip(savedTrip)
    setCurrentIndex(nextIndex)
    navigate(`/course-spot/${nextIndex}`)
  }

  return (
    <PageShell>
      <PageHeader title="저장된 여행" description="완료한 여행 기록을 다시 열어볼 수 있어요." />
      <PageContent className="mt-6">
        {savedTrips.length === 0 ? (
          <div className="border border-gray-100 rounded-2xl px-5 py-8 text-center">
            <p className="font-semibold text-gray-700">아직 저장된 여행 기록이 없습니다</p>
            <p className="text-sm text-gray-400 mt-2">여행을 완료한 뒤 기록으로 저장해보세요.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {savedTrips.map(trip => (
              <SavedTripCard
                key={trip.id}
                trip={trip}
                onOpen={() => handleOpenTrip(trip.id)}
                onReopen={() => handleReopenTrip(trip.id)}
                onRemove={() => removeSavedTrip(trip.id)}
              />
            ))}
          </div>
        )}
      </PageContent>
    </PageShell>
  )
}

function SavedTripCard({ trip, onOpen, onReopen, onRemove }) {
  const summary = getTripDisplaySummary(trip)
  const canReopen = Boolean(trip?.course?.length)

  return (
    <article className="border border-gray-100 rounded-2xl px-4 py-4 shadow-sm bg-white">
      <button onClick={onOpen} className="w-full text-left">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-bold text-gray-800">{summary.title}</p>
            {summary.dateLabel && <p className="text-xs text-gray-400 mt-1">{summary.dateLabel}</p>}
          </div>
          <span className="text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-600 font-semibold shrink-0">
            {summary.totalCount}곳
          </span>
        </div>

        {summary.representativeNames.length > 0 && (
          <p className="text-sm text-gray-500 mt-3 line-clamp-2">
            {summary.representativeNames.join(' · ')}
            {summary.totalCount > summary.representativeNames.length ? ' 외' : ''}
          </p>
        )}

        <div className="grid grid-cols-3 gap-2 mt-4">
          <MiniStat label="관광지" value={`${summary.tourSpotCount}곳`} />
          <MiniStat label="오디오" value={`${summary.audioCount}개`} />
          <MiniStat label="일정" value={`${summary.scheduleCount}개`} />
        </div>
      </button>

      <div className="flex gap-2 mt-4">
        <button
          onClick={onOpen}
          className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl font-bold text-xs"
        >
          상세보기
        </button>
        <button
          onClick={onReopen}
          disabled={!canReopen}
          className="flex-1 bg-white border border-gray-200 text-gray-600 py-2.5 rounded-xl font-bold text-xs disabled:opacity-40"
        >
          여행 다시 열기
        </button>
        <button
          onClick={onRemove}
          className="px-3 bg-white border border-gray-200 text-red-400 py-2.5 rounded-xl font-bold text-xs"
        >
          삭제
        </button>
      </div>
    </article>
  )
}

function MiniStat({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-xl px-3 py-2">
      <p className="text-[11px] text-gray-400">{label}</p>
      <p className="text-sm font-bold text-gray-800 mt-0.5">{value}</p>
    </div>
  )
}

function getSavedTripIndex(trip) {
  const courseLength = trip?.course?.length || 0
  if (!courseLength) return 0
  const index = Number(trip?.currentIndex)
  if (!Number.isFinite(index)) return courseLength - 1
  return Math.min(Math.max(index, 0), courseLength - 1)
}

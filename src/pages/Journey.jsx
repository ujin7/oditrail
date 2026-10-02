import { useNavigate } from 'react-router-dom'
import { PageContent, PageHeader, PageShell } from '../components/layout'
import { useTripStore } from '../stores/tripStore'
import { formatDateYmd } from '../utils/congestion'
import { getCourseCategoryLabel } from '../utils/course'
import { getDisplayCourseItemName, getDisplaySpotName } from '../utils/spotName'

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
  const isTripComplete = Boolean(currentTrip?.completedAt)
  const currentTripTitle = getDisplaySpotName(
    currentTrip?.spot?.name || currentItem?.rlteTatsNm || 'OdiTrail 여행',
    currentTrip?.spot?.area
  )

  function handleTripAction() {
    if (isTripComplete) {
      navigate('/journey-summary')
      return
    }

    navigate(`/course-spot/${safeIndex}`)
  }

  return (
    <PageShell>
      <PageHeader
        title="여행"
        description={isTripComplete ? '완료한 여행의 기록을 남길 수 있어요.' : '진행 중인 코스를 이어갈 수 있어요.'}
        backLabel="홈으로"
        onBack={() => navigate('/')}
      />

      <PageContent className="mt-6">
        {currentTrip && course.length > 0 ? (
          <>
            <section className="rounded-[28px] border border-[#F4E8D9] bg-white/88 px-5 py-5 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
              <p className="text-xs font-black text-[#075f5b]">{isTripComplete ? '완료한 여행' : '진행 중인 여행'}</p>
              <h2 className="mt-1 text-xl font-black text-[#302B29]">
                {currentTripTitle}
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#6f6259]">
                {getTripMeta(currentTrip)}
              </p>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#8a817a]">
                  <span>{progressCount} / {course.length} {isTripComplete ? '완료' : '진행 중'}</span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#f3f0ec]">
                  <div
                    className="h-full rounded-full bg-[#075f5b]"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <button
                onClick={handleTripAction}
                className="mt-5 flex h-14 w-full items-center justify-center rounded-2xl bg-[#075f5b] px-5 py-3 text-sm font-black text-white shadow-lg shadow-[#075f5b]/15 transition-colors hover:bg-[#044744]"
              >
                {isTripComplete ? '여행 완료 기록하기' : '이어서 여행하기'}
              </button>
              {isTripComplete && (
                <p className="text-pretty-ko mt-2 text-xs font-semibold text-gray-400">
                  완료 화면에서 오늘의 감정과 기억에 남은 장소를 저장할 수 있어요.
                </p>
              )}
            </section>

            <div className="grid grid-cols-1 gap-3 mt-5">
              <JourneyFocusCard label={isTripComplete ? '마지막 장소' : '현재 장소'} item={currentItem} tone={isTripComplete ? 'complete' : 'current'} />
              <JourneyFocusCard label="다음 장소" item={nextItem} tone="next" />
            </div>

            <section className="mt-6">
              <p className="mb-3 text-sm font-black text-[#075f5b]">코스 전체 보기</p>
              <div className="flex flex-col gap-2">
                {course.map((item, index) => (
                  <button
                    key={item.rlteTatsCd || `${item.rlteTatsNm}-${index}`}
                    onClick={() => navigate(`/course-spot/${index}`)}
                    className="rounded-2xl border border-[#F4E8D9] bg-white px-4 py-3 text-left shadow-[0_10px_22px_rgba(48,43,41,0.04)] transition-colors hover:border-[#cfe3d9] hover:bg-[#eef6f1]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-black text-[#302B29]">
                          {index + 1}. {getDisplayCourseItemName(item, currentTrip?.spot?.area)}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#8a817a]">
                          {item.timeLabel || getCourseCategoryLabel(item.rlteCtgryLclsNm)}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-semibold shrink-0 ${getStepTone(index, safeIndex, isTripComplete)}`}>
                        {getStepLabel(index, safeIndex, isTripComplete)}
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
      </PageContent>
    </PageShell>
  )
}

function JourneyFocusCard({ label, item, tone }) {
  if (!item) {
    return (
      <section className="rounded-2xl border border-dashed border-[#cfe3d9] bg-white/70 px-5 py-4">
        <p className="text-xs font-bold text-[#8a817a]">{label}</p>
        <p className="mt-1 text-sm font-semibold text-[#6f6259]">남은 장소가 없습니다.</p>
      </section>
    )
  }

  const toneClass = tone === 'current'
    ? 'bg-emerald-50 text-emerald-700'
    : tone === 'complete' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-500'
  const displayName = getDisplayCourseItemName(item)

  return (
    <section className="rounded-2xl border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#8a817a]">{label}</p>
          <p className="mt-1 text-base font-black text-[#302B29]">{displayName}</p>
          <p className="mt-1 text-xs font-semibold text-[#8a817a]">
            {item.timeLabel || getCourseCategoryLabel(item.rlteCtgryLclsNm)}
          </p>
        </div>
        <span className={`text-xs px-2 py-1 rounded-full font-semibold shrink-0 ${toneClass}`}>
          {tone === 'current' ? '진행중' : tone === 'complete' ? '완료' : '다음'}
        </span>
      </div>
    </section>
  )
}

function EmptyJourney({ onDateSearch, onRegionSelect }) {
  return (
    <div className="text-center">
      <div className="rounded-[28px] border border-[#F4E8D9] bg-white/88 px-5 py-8 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
        <p className="font-black text-[#302B29]">진행 중인 여행이 없습니다</p>
        <p className="mt-2 text-sm font-semibold text-[#6f6259]">코스를 확정하면 이곳에서 이어볼 수 있어요.</p>
      </div>
      <div className="flex flex-col gap-2 mt-5">
        <button
          onClick={onDateSearch}
          className="w-full rounded-2xl bg-[#075f5b] px-5 py-3 text-sm font-black text-white shadow-lg shadow-[#075f5b]/15 transition-colors hover:bg-[#044744]"
        >
          날짜로 여행 찾기
        </button>
        <button
          onClick={onRegionSelect}
          className="w-full rounded-2xl border border-[#F4E8D9] bg-white px-5 py-3 text-sm font-black text-[#6f6259] transition-colors hover:border-[#cfe3d9] hover:bg-[#eef6f1]"
        >
          경주 여행 시작하기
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

function getStepLabel(index, currentIndex, isTripComplete = false) {
  if (isTripComplete) return '완료'
  if (index < currentIndex) return '완료'
  if (index === currentIndex) return '현재'
  if (index === currentIndex + 1) return '다음'
  return '예정'
}

function getStepTone(index, currentIndex, isTripComplete = false) {
  if (isTripComplete) return 'bg-gray-100 text-gray-400'
  if (index < currentIndex) return 'bg-gray-100 text-gray-400'
  if (index === currentIndex) return 'bg-emerald-50 text-emerald-700'
  if (index === currentIndex + 1) return 'bg-sky-50 text-sky-600'
  return 'bg-gray-100 text-gray-500'
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageContent, PageHeader, PageShell } from '../components/layout'
import { getUserDisplayName, useKakaoAuth } from '../hooks/useKakaoAuth'
import { useTripStore } from '../stores/tripStore'
import { getCourseItemTone, getSummaryItemLabel, getTripDisplaySummary, getTripSpots } from '../utils/tripSummary'

export default function Saved() {
  const navigate = useNavigate()
  const savedTrips = useTripStore(state => state.savedTrips || [])
  const getSavedTrip = useTripStore(state => state.getSavedTrip)
  const removeSavedTrip = useTripStore(state => state.removeSavedTrip)
  const reopenSavedTrip = useTripStore(state => state.reopenSavedTrip)
  const { authError, isAuthLoading, loginWithKakao, session, user } = useKakaoAuth('/saved')

  function handleOpenTrip(id) {
    if (!getSavedTrip(id)) return
    navigate(`/saved/${id}`)
  }

  function handleReopenTrip(id) {
    const savedTrip = getSavedTrip(id)
    const nextIndex = reopenSavedTrip(savedTrip)
    if (nextIndex === null) return
    navigate(`/course-spot/${nextIndex}`)
  }

  return (
    <PageShell>
      <PageHeader title="저장된 여행" description="기록은 읽고, 코스는 다시 걸을 수 있게 나눠두었어요." />
      <PageContent className="mt-6">
        <SavedAuthBanner
          authError={authError}
          isAuthLoading={isAuthLoading}
          onLogin={loginWithKakao}
          session={session}
          user={user}
        />

        {savedTrips.length === 0 ? (
          <div className="mt-4 border border-gray-100 rounded-2xl px-5 py-8 text-center">
            <p className="font-semibold text-gray-700">아직 저장된 여행 기록이 없습니다</p>
            <p className="text-sm text-gray-400 mt-2">여행을 완료한 뒤 기록으로 저장해보세요.</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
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

function SavedAuthBanner({ authError, isAuthLoading, onLogin, session, user }) {
  if (session) {
    return (
      <section className="rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4">
        <p className="text-sm font-black text-emerald-800">
          {getUserDisplayName(user)}님의 여행 기록
        </p>
        <p className="text-pretty-ko mt-1 text-xs font-semibold leading-relaxed text-emerald-700">
          저장한 여행을 이곳에서 다시 열어볼 수 있어요.
        </p>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-yellow-100 bg-[#fff8d7] px-5 py-4">
      <p className="text-sm font-black text-gray-950">여행 기록을 계정과 함께 보관해요</p>
      <p className="text-pretty-ko mt-1 text-xs font-semibold leading-relaxed text-gray-600">
        카카오로 로그인하면 저장한 여행을 더 안전하게 이어갈 수 있어요.
      </p>
      <button
        onClick={onLogin}
        disabled={isAuthLoading}
        className="mt-3 w-full rounded-2xl bg-[#fee500] px-5 py-3 text-sm font-black text-[#191919] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isAuthLoading ? '확인 중...' : '카카오로 로그인'}
      </button>
      {authError && (
        <p className="text-pretty-ko mt-3 text-xs font-bold leading-relaxed text-red-500">
          {authError}
        </p>
      )}
    </section>
  )
}

function SavedTripCard({ trip, onOpen, onReopen, onRemove }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const summary = getTripDisplaySummary(trip)
  const courseItems = trip?.course?.length ? trip.course : getTripSpots(trip)
  const canReopen = Boolean(trip?.course?.length)

  function handleRemove() {
    onRemove()
    setConfirmingDelete(false)
  }

  return (
    <article className="border border-gray-100 rounded-2xl px-4 py-4 shadow-sm bg-white">
      <div className="flex items-start justify-between gap-3">
        <button onClick={onOpen} className="min-w-0 flex-1 text-left">
          <div>
            <p className="font-bold text-gray-800">{summary.title}</p>
            {summary.dateLabel && <p className="text-xs text-gray-400 mt-1">{summary.dateLabel}</p>}
          </div>
        </button>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-600 font-semibold shrink-0">
            {summary.totalCount}곳
          </span>
          <button
            onClick={() => setConfirmingDelete(true)}
            className="rounded-full px-2 py-1 text-xs font-black text-red-300 transition-colors hover:bg-red-50 hover:text-red-500"
          >
            삭제
          </button>
        </div>
      </div>

      <button onClick={onOpen} className="mt-3 w-full text-left">
        <SavedCoursePreview items={courseItems} />

        <p className="mt-3 text-xs font-semibold text-gray-400">
          감정 기록, 방문 장소, 저장한 메모를 확인해요.
        </p>

        <div className="grid grid-cols-3 gap-2 mt-4">
          <MiniStat label="관광지" value={`${summary.tourSpotCount}곳`} />
          <MiniStat label="오디오" value={`${summary.audioCount}개`} />
          <MiniStat label="일정" value={`${summary.scheduleCount}개`} />
        </div>
      </button>

      {confirmingDelete ? (
        <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3">
          <p className="text-sm font-black text-red-500">이 여행 기록을 삭제할까요?</p>
          <p className="mt-1 text-xs font-semibold text-red-400">삭제한 기록은 다시 불러올 수 없어요.</p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => setConfirmingDelete(false)}
              className="flex-1 rounded-xl border border-red-100 bg-white py-2.5 text-xs font-black text-gray-500"
            >
              취소
            </button>
            <button
              onClick={handleRemove}
              className="flex-1 rounded-xl bg-red-500 py-2.5 text-xs font-black text-white"
            >
              삭제하기
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <button
            onClick={onReopen}
            disabled={!canReopen}
            className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold text-sm disabled:opacity-40"
            title="마지막 진행 지점부터 다시 열어요"
          >
            코스 다시 걷기
          </button>
          <p className="mt-2 text-center text-[11px] font-semibold text-gray-400">
            카드를 누르면 여행 기록을 읽을 수 있어요.
          </p>
        </div>
      )}
    </article>
  )
}

function SavedCoursePreview({ items }) {
  if (!items.length) {
    return <p className="text-sm text-gray-400">저장된 코스가 없습니다.</p>
  }

  return (
    <ol className="flex flex-col gap-2">
      {items.map((item, index) => (
        <li key={getSavedCourseItemKey(item, index)} className="flex items-center gap-2 text-sm text-gray-600">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-black text-emerald-600">
            {index + 1}
          </span>
          <span className="min-w-0 flex-1 truncate font-semibold">{getSavedCourseItemName(item)}</span>
          <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-bold ${getCourseItemTone(item)}`}>
            {getSummaryItemLabel(item)}
          </span>
        </li>
      ))}
    </ol>
  )
}

function getSavedCourseItemKey(item, index) {
  return item?.id || item?.rlteTatsCd || item?.name || item?.rlteTatsNm || index
}

function getSavedCourseItemName(item) {
  return item?.name || item?.rlteTatsNm || '이름 없는 장소'
}
function MiniStat({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-xl px-3 py-2">
      <p className="text-[11px] text-gray-400">{label}</p>
      <p className="text-sm font-bold text-gray-800 mt-0.5">{value}</p>
    </div>
  )
}

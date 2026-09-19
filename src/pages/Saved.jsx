import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageContent, PageHeader, PageShell } from '../components/layout'
import { getUserDisplayName, useKakaoAuth } from '../hooks/useKakaoAuth'
import { useTripStore } from '../stores/tripStore'
import { logHandledError } from '../utils/errors'
import { shareTripToKakao } from '../utils/kakaoShare'
import { hasReflection } from '../utils/reflection'
import { getShareTripErrorMessage, makeSharedTripUrl } from '../utils/shareTrip'
import { createSharedTrip } from '../utils/sharedTrips'
import { getDisplayCourseItemName } from '../utils/spotName'
import { getCourseItemTone, getSummaryItemLabel, getTripDisplaySummary, getTripSpots } from '../utils/tripSummary'

export default function Saved() {
  const navigate = useNavigate()
  const savedTrips = useTripStore(state => state.savedTrips || [])
  const getSavedTrip = useTripStore(state => state.getSavedTrip)
  const removeSavedTrip = useTripStore(state => state.removeSavedTrip)
  const reopenSavedTrip = useTripStore(state => state.reopenSavedTrip)
  const { authError, isAuthLoading, loginWithKakao, session, user } = useKakaoAuth('/saved')
  const stats = getSavedStats(savedTrips)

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

  async function handleShareTrip(trip) {
    const sharedId = await createSharedTrip(trip)
    return shareTripToKakao(trip, makeSharedTripUrl(sharedId))
  }

  return (
    <PageShell>
      <PageHeader title="저장된 여행" description="여행명, 감정, 메모, 코스를 한곳에 모아두었어요." />
      <PageContent className="mt-6">
        <SavedAuthBanner
          authError={authError}
          isAuthLoading={isAuthLoading}
          onLogin={loginWithKakao}
          session={session}
          user={user}
        />

        {savedTrips.length > 0 && (
          <section className="mt-4 grid grid-cols-3 gap-2">
            <SavedStat label="여행 기록" value={`${stats.tripCount}개`} />
            <SavedStat label="방문 장소" value={`${stats.spotCount}곳`} />
            <SavedStat label="감정 메모" value={`${stats.reflectionCount}개`} />
          </section>
        )}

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
                onShare={() => handleShareTrip(trip)}
              />
            ))}
          </div>
        )}
      </PageContent>
    </PageShell>
  )
}

function SavedStat({ label, value }) {
  return (
    <div className="rounded-2xl bg-gray-50 px-4 py-3">
      <p className="text-[11px] font-bold text-gray-400">{label}</p>
      <p className="mt-1 text-lg font-black text-gray-900">{value}</p>
    </div>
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

function SavedTripCard({ trip, onOpen, onReopen, onRemove, onShare }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [shareStatus, setShareStatus] = useState('')
  const summary = getTripDisplaySummary(trip)
  const courseItems = trip?.course?.length ? trip.course : getTripSpots(trip)
  const canReopen = Boolean(trip?.course?.length)
  const reflection = trip.reflection || null
  const hasJournal = hasReflection(reflection)

  function handleRemove() {
    onRemove()
    setConfirmingDelete(false)
  }

  async function handleShare() {
    if (sharing) return

    try {
      setSharing(true)
      setShareStatus('공유 링크를 만들고 있어요.')
      const result = await onShare()
      setShareStatus(result?.fallback ? '공유 링크를 복사했어요.' : '')
    } catch (error) {
      logHandledError('저장 목록 여행 공유 실패:', error)
      setShareStatus(getShareTripErrorMessage(error))
    } finally {
      setSharing(false)
    }
  }

  return (
    <article className="rounded-3xl border border-gray-100 bg-white px-4 py-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <button onClick={onOpen} className="min-w-0 flex-1 text-left">
          <p className="text-xs font-black text-emerald-700">여행 기록</p>
          <h2 className="mt-1 line-clamp-2 text-lg font-black leading-snug text-gray-950">{summary.title}</h2>
          <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-bold text-gray-400">
            {summary.dateLabel && <span>{summary.dateLabel}</span>}
            <span>{summary.totalCount}곳 방문</span>
            {summary.audioCount > 0 && <span>오디오 {summary.audioCount}개</span>}
          </div>
        </button>
        <div className="flex shrink-0 flex-col items-end gap-2">
          {reflection?.mood && (
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-black text-emerald-700">
              {reflection.mood}
            </span>
          )}
          <button
            onClick={() => setConfirmingDelete(true)}
            className="rounded-full px-2 py-1 text-[11px] font-black text-red-300 transition-colors hover:bg-red-50 hover:text-red-500"
          >
            삭제
          </button>
        </div>
      </div>

      <button onClick={onOpen} className="mt-3 w-full text-left">
        <SavedReflectionPreview reflection={reflection} />
        <SavedCoursePreview items={courseItems} />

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
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            onClick={onOpen}
            className="rounded-xl border border-gray-200 bg-white py-3 text-xs font-black text-gray-600"
          >
            기록 보기
          </button>
          <button
            onClick={handleShare}
            disabled={sharing}
            className="rounded-xl border border-gray-200 bg-white py-3 text-xs font-black text-gray-600 disabled:opacity-40"
          >
            {sharing ? '준비 중' : '공유'}
          </button>
          <button
            onClick={onReopen}
            disabled={!canReopen}
            className="rounded-xl bg-emerald-600 py-3 text-xs font-black text-white disabled:opacity-40"
            title="마지막 진행 지점부터 다시 열어요"
          >
            다시 걷기
          </button>
          {shareStatus && (
            <p className="col-span-3 text-center text-[11px] font-semibold text-gray-400">{shareStatus}</p>
          )}
          {!hasJournal && (
            <p className="col-span-3 text-center text-[11px] font-semibold text-gray-400">
              기록 보기에서 감정과 한 줄 메모를 추가할 수 있어요.
            </p>
          )}
        </div>
      )}
    </article>
  )
}

function SavedReflectionPreview({ reflection }) {
  if (!hasReflection(reflection)) {
    return (
      <div className="rounded-2xl bg-gray-50 px-4 py-3">
        <p className="text-xs font-bold text-gray-400">아직 남긴 감정 기록이 없어요.</p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl bg-emerald-50 px-4 py-3">
      {reflection.favoriteSpotName && (
        <p className="text-xs font-black text-emerald-700">기억에 남은 곳 · {reflection.favoriteSpotName}</p>
      )}
      {reflection.note ? (
        <p className="text-pretty-ko mt-1 line-clamp-2 text-sm font-semibold leading-relaxed text-gray-700">
          {reflection.note}
        </p>
      ) : (
        <p className="mt-1 text-sm font-semibold text-gray-500">감정만 기록해두었어요.</p>
      )}
    </div>
  )
}

function SavedCoursePreview({ items }) {
  if (!items.length) {
    return <p className="mt-3 text-sm text-gray-400">저장된 코스가 없습니다.</p>
  }

  return (
    <ol className="mt-3 flex flex-col gap-2">
      {items.slice(0, 3).map((item, index) => (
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
      {items.length > 3 && (
        <li className="pl-8 text-xs font-bold text-gray-400">외 {items.length - 3}곳 더 보기</li>
      )}
    </ol>
  )
}

function getSavedCourseItemKey(item, index) {
  return item?.id || item?.rlteTatsCd || item?.name || item?.rlteTatsNm || index
}

function getSavedCourseItemName(item) {
  return getDisplayCourseItemName(item) || '이름 없는 장소'
}
function MiniStat({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-xl px-3 py-2">
      <p className="text-[11px] text-gray-400">{label}</p>
      <p className="text-sm font-bold text-gray-800 mt-0.5">{value}</p>
    </div>
  )
}

function getSavedStats(savedTrips) {
  return savedTrips.reduce((stats, trip) => {
    const summary = getTripDisplaySummary(trip)

    return {
      tripCount: stats.tripCount + 1,
      spotCount: stats.spotCount + summary.totalCount,
      reflectionCount: stats.reflectionCount + (hasReflection(trip.reflection) ? 1 : 0),
    }
  }, {
    tripCount: 0,
    spotCount: 0,
    reflectionCount: 0,
  })
}

import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUserDisplayName, useKakaoAuth } from '../hooks/useKakaoAuth'
import { useTripStore } from '../stores/tripStore'
import { getErrorMessage, logHandledError } from '../utils/errors'
import { getDisplayCourseItemName } from '../utils/spotName'
import { countReflectionItems, getTripDisplaySummary } from '../utils/tripSummary'
import { getTripFallbackImage, getTripHeroImage } from '../utils/tripImages'
import { backupUserSavedTrips, listUserSavedTrips, mergeCachedAndCloudTrips, readCachedUserSavedTrips } from '../utils/userSavedTrips'

const SORT_OPTIONS = [
  { id: 'all', label: '전체' },
  { id: 'recent', label: '최근 저장순' },
  { id: 'name', label: '이름순' },
]

export default function Saved() {
  const navigate = useNavigate()
  const [sortMode, setSortMode] = useState('all')
  const [syncStatus, setSyncStatus] = useState('')
  const [syncError, setSyncError] = useState('')
  const [loadingCloudTrips, setLoadingCloudTrips] = useState(false)
  const [backingUp, setBackingUp] = useState(false)
  const localSavedTrips = useTripStore(state => state.savedTrips || [])
  const accountSavedTrips = useTripStore(state => state.accountSavedTrips || [])
  const setAccountSavedTrips = useTripStore(state => state.setAccountSavedTrips)
  const clearAccountSavedTrips = useTripStore(state => state.clearAccountSavedTrips)
  const { authError, isAuthLoading, loginWithKakao, session, user } = useKakaoAuth('/saved')
  const userId = session?.user?.id || ''
  const visibleTrips = session ? accountSavedTrips : localSavedTrips
  const pendingAccountTrips = accountSavedTrips.filter(trip => trip.cloudSyncStatus === 'pending')
  const sortedTrips = useMemo(() => sortTrips(visibleTrips, sortMode), [visibleTrips, sortMode])
  const backgroundImage = getTripHeroImage(visibleTrips[0]) || getTripFallbackImage()
  const showSortFilters = visibleTrips.length >= 2

  useEffect(() => {
    if (!userId) {
      const timer = setTimeout(() => {
        clearAccountSavedTrips()
        setSyncStatus('')
        setSyncError('')
        setLoadingCloudTrips(false)
      }, 0)
      return () => clearTimeout(timer)
    }

    let ignore = false

    async function loadAccountTrips() {
      try {
        setLoadingCloudTrips(true)
        setSyncError('')
        setSyncStatus('계정에 저장된 여행을 불러오고 있어요.')
        setAccountSavedTrips(userId, [])
        const trips = mergeCachedAndCloudTrips(userId, await listUserSavedTrips(userId))
        if (ignore) return
        setAccountSavedTrips(userId, trips)
        setSyncStatus(trips.length ? '계정 여행 기록을 불러왔어요.' : '')
      } catch (error) {
        if (ignore) return
        logHandledError('계정 여행 기록 조회 실패:', error)
        setAccountSavedTrips(userId, readCachedUserSavedTrips(userId))
        setSyncError(getErrorMessage(error, '계정 여행 기록을 불러오지 못했어요.'))
        setSyncStatus('기기에 저장된 기록은 그대로 보존되어 있어요.')
      } finally {
        if (!ignore) setLoadingCloudTrips(false)
      }
    }

    loadAccountTrips()

    return () => {
      ignore = true
    }
  }, [clearAccountSavedTrips, setAccountSavedTrips, userId])

  async function handleBackupLocalTrips() {
    if (!userId || backingUp || localSavedTrips.length === 0) return

    try {
      setBackingUp(true)
      setSyncError('')
      setSyncStatus('이 기기의 여행 기록을 계정에 백업하고 있어요.')
      await backupUserSavedTrips(userId, localSavedTrips)
      const trips = mergeCachedAndCloudTrips(userId, await listUserSavedTrips(userId))
      setAccountSavedTrips(userId, trips)
      setSyncStatus('이 기기의 여행 기록을 계정에 백업했어요.')
    } catch (error) {
      logHandledError('기기 여행 기록 백업 실패:', error)
      setSyncError(getErrorMessage(error, '계정 백업에 실패했어요.'))
      setSyncStatus('기기 기록은 삭제되지 않았어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setBackingUp(false)
    }
  }

  async function handleRetryPendingTrips() {
    if (!userId || backingUp || pendingAccountTrips.length === 0) return

    try {
      setBackingUp(true)
      setSyncError('')
      setSyncStatus('저장하지 못한 계정 기록을 다시 동기화하고 있어요.')
      await backupUserSavedTrips(userId, pendingAccountTrips)
      const trips = mergeCachedAndCloudTrips(userId, await listUserSavedTrips(userId))
      setAccountSavedTrips(userId, trips)
      setSyncStatus('계정 기록 동기화를 완료했어요.')
    } catch (error) {
      logHandledError('계정 여행 기록 재동기화 실패:', error)
      setSyncError(getErrorMessage(error, '계정 기록 동기화에 실패했어요.'))
      setSyncStatus('기기 안의 계정 캐시는 유지했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setBackingUp(false)
    }
  }

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#FFFAF5] pb-[calc(5.75rem+env(safe-area-inset-bottom))] lg:pb-12">
      <header className="relative mx-auto min-h-[245px] w-full max-w-[1180px] overflow-hidden px-5 pb-10 pt-10 lg:mt-6 lg:rounded-[28px] lg:px-10">
        <img src={backgroundImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FFFAF5]/50 via-[#FFFAF5]/20 to-[#FFFAF5]/78" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFFAF5]/64 via-[#FFFAF5]/24 to-transparent" />
        <div className="absolute inset-0 bg-[#075f5b]/8" />
        <div className="relative z-10 pt-6">
          <p className="text-sm font-black text-[#075f5b]">{session ? '계정 여행 기록' : '이 기기의 여행 기록'}</p>
          <h1 className="mt-2 text-[34px] font-black leading-tight text-[#111111] lg:text-5xl">저장한 여행</h1>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-[#302B29]">
            {session ? '카카오 계정에 저장된 여행을 불러왔어요.' : '이 기기에 저장된 여행을 모아두었어요.'}
          </p>
        </div>
      </header>

      <main className="relative z-10 mx-auto -mt-3 w-full max-w-[1180px] px-4 lg:px-10">
        {showSortFilters && (
          <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-2">
            {SORT_OPTIONS.map(option => (
              <button
                key={option.id}
                onClick={() => setSortMode(option.id)}
                className={`h-12 shrink-0 rounded-full px-6 text-sm font-black shadow-sm transition-colors ${
                  sortMode === option.id
                    ? 'bg-[#075f5b] text-white'
                    : 'border border-[#F4E8D9] bg-white/88 text-[#302B29]'
                }`}
              >
                {option.id === 'all' ? `${option.label} ${visibleTrips.length}` : option.label}
              </button>
            ))}
          </div>
        )}

        {loadingCloudTrips ? (
          <section className="mt-8 rounded-[20px] border border-[#F4E8D9] bg-white/92 px-5 py-9 text-center shadow-sm">
            <p className="text-sm font-black text-[#075f5b]">계정 여행 기록을 불러오고 있어요.</p>
          </section>
        ) : visibleTrips.length === 0 ? (
          <EmptySaved onStart={() => navigate('/region-select')} session={session} />
        ) : (
          <section className={`${showSortFilters ? 'mt-3' : 'mt-0'} grid gap-3 lg:grid-cols-2`}>
            {sortedTrips.map(trip => (
              <SavedTripCard
                key={trip.id}
                trip={trip}
                onOpen={() => navigate(`/saved/${trip.id}`)}
              />
            ))}
          </section>
        )}

        {session && localSavedTrips.length > 0 && (
          <CloudBackupBanner
            backingUp={backingUp}
            count={localSavedTrips.length}
            onBackup={handleBackupLocalTrips}
          />
        )}

        {session && pendingAccountTrips.length > 0 && (
          <CloudRetryBanner
            count={pendingAccountTrips.length}
            retrying={backingUp}
            onRetry={handleRetryPendingTrips}
          />
        )}

        {!session && localSavedTrips.length > 0 && (
          <SavedAuthBanner
            authError={authError}
            isAuthLoading={isAuthLoading}
            onLogin={loginWithKakao}
          />
        )}

        {session && (
          <p className="mt-4 rounded-2xl border border-[#F4E8D9] bg-white/80 px-4 py-3 text-xs font-bold text-[#6f6259]">
            {getUserDisplayName(user)}님의 계정 기록을 보고 있어요.
          </p>
        )}

        {(syncStatus || syncError) && (
          <p className={`mt-3 rounded-2xl border px-4 py-3 text-xs font-bold ${
            syncError ? 'border-red-100 bg-red-50 text-red-500' : 'border-emerald-100 bg-emerald-50 text-emerald-700'
          }`}>
            {syncError || syncStatus}
          </p>
        )}
      </main>
    </div>
  )
}

function SavedTripCard({ onOpen, trip }) {
  const summary = getTripDisplaySummary(trip)
  const imageUrl = getTripHeroImage(trip) || getTripFallbackImage()
  const note = getReflectionPreview(trip)

  return (
    <button
      onClick={onOpen}
      className="grid min-h-[158px] grid-cols-[9rem_minmax(0,1fr)] gap-4 rounded-[18px] border border-[#F4E8D9] bg-white/92 p-3 text-left shadow-[0_10px_22px_rgba(48,43,41,0.06)] transition-colors hover:border-[#cfe3d9] hover:bg-white max-[420px]:grid-cols-[8rem_minmax(0,1fr)]"
    >
      <img src={imageUrl} alt="" className="h-full min-h-[132px] w-full rounded-xl object-cover" loading="lazy" />
      <div className="flex min-w-0 flex-col py-1">
        <h2 className="line-clamp-2 text-lg font-black leading-snug text-[#302B29]">{summary.title}</h2>
        <p className="mt-1 text-sm font-semibold text-[#6f6259]">
          {[summary.dateLabel, '경주'].filter(Boolean).join(' · ')}
        </p>
        <p className="mt-2 line-clamp-2 text-sm font-semibold leading-relaxed text-[#6f6259]">
          “{note}”
        </p>
        <p className="mt-auto truncate pt-3 text-xs font-black text-[#075f5b]">
          코스 {summary.totalCount}곳 · 오디오 {summary.audioCount}개 · 기록 {countReflectionItems(trip.reflection)}개
        </p>
      </div>
    </button>
  )
}

function CloudBackupBanner({ backingUp, count, onBackup }) {
  return (
    <section className="mt-5 rounded-[18px] border border-[#d8eee5] bg-[#e7f3ed]/92 px-4 py-4 shadow-sm">
      <div className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3">
        <BookmarkIcon className="h-7 w-7 text-[#075f5b]" />
        <div>
          <p className="text-sm font-black text-[#302B29]">이 기기의 기록을 계정에 백업할까요?</p>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-[#6f6259]">
            기기에 저장된 여행 {count}개를 같은 카카오 계정에서 볼 수 있게 저장합니다.
          </p>
        </div>
        <button
          onClick={onBackup}
          disabled={backingUp}
          className="rounded-xl bg-[#075f5b] px-4 py-3 text-xs font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {backingUp ? '백업 중' : '백업'}
        </button>
      </div>
    </section>
  )
}

function CloudRetryBanner({ count, onRetry, retrying }) {
  return (
    <section className="mt-5 rounded-[18px] border border-yellow-100 bg-[#F4E8D9] px-4 py-4 shadow-sm">
      <div className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3">
        <BookmarkIcon className="h-7 w-7 text-[#88644F]" />
        <div>
          <p className="text-sm font-black text-[#302B29]">계정 저장을 다시 시도할 기록이 있어요</p>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-[#6f6259]">
            네트워크 문제로 남아 있는 기록 {count}개를 다시 동기화합니다.
          </p>
        </div>
        <button
          onClick={onRetry}
          disabled={retrying}
          className="rounded-xl bg-[#88644F] px-4 py-3 text-xs font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {retrying ? '동기화 중' : '재시도'}
        </button>
      </div>
    </section>
  )
}

function SavedAuthBanner({ authError, isAuthLoading, onLogin }) {
  return (
    <section className="mt-5 rounded-[18px] border border-[#d8eee5] bg-[#e7f3ed]/92 px-4 py-4 shadow-sm">
      <div className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3">
        <BookmarkIcon className="h-7 w-7 text-[#075f5b]" />
        <div>
          <p className="text-sm font-black text-[#302B29]">여행을 계정에 안전하게 보관하세요</p>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-[#6f6259]">
            카카오로 로그인하면 다른 기기에서도 계정에 저장한 여행을 볼 수 있어요.
          </p>
        </div>
        <button
          onClick={onLogin}
          disabled={isAuthLoading}
          className="rounded-xl bg-[#fee500] px-4 py-3 text-xs font-black text-[#191919] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isAuthLoading ? '확인 중' : '카카오 로그인'}
        </button>
      </div>
      {authError && (
        <p className="text-pretty-ko mt-3 text-xs font-bold leading-relaxed text-red-500">
          {authError}
        </p>
      )}
    </section>
  )
}

function EmptySaved({ onStart, session }) {
  return (
    <section className="mt-8 rounded-[20px] border border-[#F4E8D9] bg-white/92 px-5 py-9 text-center shadow-sm">
      <p className="text-lg font-black text-[#302B29]">아직 저장한 여행이 없어요</p>
      <p className="mt-2 text-sm font-semibold leading-relaxed text-[#6f6259]">
        {session ? '계정에 저장된 여행이 아직 없어요.' : '경주 여행을 완료하고 오늘의 기록을 남겨보세요.'}
      </p>
      <button
        onClick={onStart}
        className="mt-5 rounded-2xl bg-[#075f5b] px-5 py-3 text-sm font-black text-white shadow-lg shadow-[#075f5b]/15"
      >
        경주 여행 시작하기
      </button>
    </section>
  )
}

function sortTrips(trips, sortMode) {
  const copied = [...trips]

  if (sortMode === 'name') {
    return copied.sort((a, b) => getTripDisplaySummary(a).title.localeCompare(getTripDisplaySummary(b).title, 'ko'))
  }

  return copied.sort((a, b) => new Date(b.cloudUpdatedAt || b.createdAt || b.completedAt || 0) - new Date(a.cloudUpdatedAt || a.createdAt || a.completedAt || 0))
}

function getReflectionPreview(trip) {
  const reflection = trip?.reflection
  if (reflection?.note) return reflection.note
  if (reflection?.favoriteSpotName) return `${reflection.favoriteSpotName}이 가장 기억에 남아요.`
  if (reflection?.mood) return reflection.mood

  const firstSpotName = getDisplayCourseItemName(trip?.course?.[0] || trip?.spots?.[0])
  return firstSpotName ? `${firstSpotName}에서 시작한 여행이에요.` : '저장한 경주 여행이에요.'
}

function BookmarkIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 5.5A2.5 2.5 0 0 1 9.5 3h5A2.5 2.5 0 0 1 17 5.5V21l-5-3-5 3z" />
    </svg>
  )
}

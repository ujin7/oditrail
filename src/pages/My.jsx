import { useNavigate } from 'react-router-dom'
import packageJson from '../../package.json'
import { getUserDisplayName, useKakaoAuth } from '../hooks/useKakaoAuth'
import { useTripStore } from '../stores/tripStore'
import { formatDateYmd } from '../utils/congestion'
import { hasReflection } from '../utils/reflection'
import { getDisplaySpotName } from '../utils/spotName'
import { getTripDisplaySummary } from '../utils/tripSummary'
import { getTripFallbackImage, getTripHeroImage } from '../utils/tripImages'

export default function My() {
  const navigate = useNavigate()
  const savedTrips = useTripStore(state => state.savedTrips || [])
  const currentTrip = useTripStore(state => state.currentTrip)
  const currentIndex = useTripStore(state => state.currentIndex)
  const stats = getMyStats(savedTrips)
  const { authError, isAuthLoading, loginWithKakao, logout, session, user } = useKakaoAuth('/my')
  const backgroundImage = getTripHeroImage(savedTrips[0] || currentTrip) || getTripFallbackImage()

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#FFFAF5] pb-[calc(5.75rem+env(safe-area-inset-bottom))] lg:pb-12">
      <header className="relative mx-auto min-h-[230px] w-full max-w-[1180px] overflow-hidden px-5 pb-10 pt-10 lg:mt-6 lg:rounded-[28px] lg:px-10">
        <img src={backgroundImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FFFAF5]/92 via-[#FFFAF5]/72 to-[#FFFAF5]" />
        <div className="relative z-10 pt-8">
          <h1 className="text-[34px] font-black leading-tight text-[#111111] lg:text-5xl">마이</h1>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-[#302B29]">
            나의 경주 여행 기록을 모아보세요.
          </p>
        </div>
      </header>

      <main className="relative z-10 mx-auto -mt-4 flex w-full max-w-[1180px] flex-col gap-4 px-4 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:px-10">
        <div className="flex flex-col gap-4">
          <AccountCard
            authError={authError}
            isAuthLoading={isAuthLoading}
            loginWithKakao={loginWithKakao}
            logout={logout}
            session={session}
            user={user}
          />

          <TravelStatsCard stats={stats} />

          {currentTrip?.course?.length > 0 && (
            <CurrentTripCard
              currentIndex={currentIndex}
              onOpen={() => navigate(currentTrip.completedAt ? '/journey-summary' : `/course-spot/${Math.min(currentIndex, currentTrip.course.length - 1)}`)}
              trip={currentTrip}
            />
          )}
        </div>

        <OdiTrailInfoList onGoHome={() => navigate('/')} />
      </main>
    </div>
  )
}

function AccountCard({ authError, isAuthLoading, loginWithKakao, logout, session, user }) {
  return (
    <section className="rounded-[18px] border border-[#F4E8D9] bg-white/92 px-4 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <div className="grid grid-cols-[3.75rem_minmax(0,1fr)_auto] items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e5e5e5] text-white">
          <UserIcon className="h-8 w-8" />
        </div>
        {session ? (
          <div className="min-w-0">
            <p className="truncate text-base font-black text-[#302B29]">{getUserDisplayName(user)}님</p>
            <p className="mt-1 text-xs font-semibold text-[#6f6259]">카카오 계정으로 연결되어 있어요.</p>
          </div>
        ) : (
          <div className="min-w-0">
            <p className="text-base font-black text-[#302B29]">여행 기록을 안전하게 보관하세요</p>
            <p className="mt-1 text-xs font-semibold text-[#6f6259]">카카오 계정으로 저장한 여행을 이어볼 수 있어요.</p>
          </div>
        )}
        {session ? (
          <button
            onClick={logout}
            disabled={isAuthLoading}
            className="rounded-xl border border-[#F4E8D9] bg-white px-4 py-3 text-xs font-black text-[#6f6259] disabled:cursor-not-allowed disabled:opacity-60"
          >
            로그아웃
          </button>
        ) : (
          <button
            onClick={loginWithKakao}
            disabled={isAuthLoading}
            className="rounded-xl bg-[#fee500] px-4 py-3 text-xs font-black text-[#191919] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isAuthLoading ? '확인 중' : '카카오로 시작하기'}
          </button>
        )}
      </div>
      {authError && (
        <p className="text-pretty-ko mt-3 text-xs font-bold leading-relaxed text-red-500">
          {authError}
        </p>
      )}
    </section>
  )
}

function TravelStatsCard({ stats }) {
  const items = [
    { icon: <BookIcon className="h-7 w-7" />, label: '저장한 여행', value: stats.tripCount },
    { icon: <PinIcon className="h-7 w-7" />, label: '관광지', value: stats.totalSpots },
    { icon: <AudioIcon className="h-7 w-7" />, label: '오디오 해설', value: stats.audioCount },
    { icon: <NoteIcon className="h-7 w-7" />, label: '감정 메모', value: stats.reflectionCount },
  ]

  return (
    <section>
      <h2 className="mb-3 text-lg font-black text-[#302B29]">나의 여행 기록</h2>
      <div className="grid grid-cols-4 divide-x divide-[#F4E8D9] rounded-[18px] border border-[#F4E8D9] bg-white/92 px-2 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
        {items.map(item => (
          <div key={item.label} className="flex min-w-0 flex-col items-center px-2 text-center">
            <div className="text-[#075f5b]">{item.icon}</div>
            <p className="mt-2 text-xl font-black text-[#111111]">{item.value}</p>
            <p className="mt-1 text-[11px] font-semibold leading-tight text-[#6f6259]">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function CurrentTripCard({ currentIndex, onOpen, trip }) {
  const course = trip.course || []
  const progressCount = trip.completedAt ? course.length : Math.min(currentIndex + 1, course.length)
  const progressPercent = course.length ? Math.round((progressCount / course.length) * 100) : 0
  const title = getDisplaySpotName(
    trip?.spot?.name || course[currentIndex]?.rlteTatsNm || 'OdiTrail 여행',
    trip?.spot?.area
  )

  return (
    <section className="rounded-[18px] border border-[#F4E8D9] bg-white/92 px-4 py-4 shadow-sm">
      <p className="text-xs font-black text-[#075f5b]">{trip.completedAt ? '완료한 여행' : '진행 중인 여행'}</p>
      <h2 className="mt-1 text-lg font-black text-[#302B29]">{title}</h2>
      <p className="mt-1 text-xs font-semibold text-[#6f6259]">{getCurrentTripMeta(trip)}</p>
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#8a817a]">
          <span>{progressCount} / {course.length}</span>
          <span>{progressPercent}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#f3f0ec]">
          <div className="h-full rounded-full bg-[#075f5b]" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>
      <button onClick={onOpen} className="mt-4 w-full rounded-2xl bg-[#075f5b] px-5 py-3 text-sm font-black text-white">
        {trip.completedAt ? '여행 완료 기록하기' : '이어서 여행하기'}
      </button>
    </section>
  )
}

function OdiTrailInfoList({ onGoHome }) {
  return (
    <section id="oditrail-info" className="rounded-[18px] border border-[#F4E8D9] bg-white/70 px-4 py-4 shadow-sm lg:sticky lg:top-28">
      <h2 className="text-lg font-black text-[#302B29]">OdiTrail</h2>
      <div className="mt-3 divide-y divide-[#F4E8D9]">
        <InfoButton icon={<CloudIcon className="h-5 w-5" />} label="서비스 소개" onClick={onGoHome} />
        <InfoRow icon={<InfoIcon className="h-5 w-5" />} label="앱 버전" value={`v${packageJson.version}`} />
      </div>
    </section>
  )
}

function InfoButton({ icon, label, onClick }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 py-4 text-left">
      <span className="text-[#4b5563]">{icon}</span>
      <span className="min-w-0 flex-1 text-sm font-semibold text-[#302B29]">{label}</span>
      <ChevronIcon className="h-5 w-5 text-[#8a817a]" />
    </button>
  )
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 py-4">
      <span className="text-[#4b5563]">{icon}</span>
      <span className="min-w-0 flex-1 text-sm font-semibold text-[#302B29]">{label}</span>
      <span className="text-sm font-semibold text-[#8a817a]">{value}</span>
    </div>
  )
}

function getMyStats(savedTrips) {
  const summaries = savedTrips.map(getTripDisplaySummary)
  const reflections = savedTrips.map(trip => trip.reflection).filter(hasReflection)

  return {
    tripCount: savedTrips.length,
    totalSpots: summaries.reduce((sum, summary) => sum + summary.tourSpotCount, 0),
    audioCount: summaries.reduce((sum, summary) => sum + summary.audioCount, 0),
    reflectionCount: reflections.reduce((sum, reflection) => sum + countReflectionItems(reflection), 0),
  }
}

function countReflectionItems(reflection) {
  if (!hasReflection(reflection)) return 0
  return [reflection?.mood, reflection?.favoriteSpotName, reflection?.note].filter(Boolean).length
}

function getCurrentTripMeta(trip) {
  const parts = [
    trip.spot?.area,
    trip.date?.baseYmd ? formatDateYmd(trip.date.baseYmd) : '',
  ].filter(Boolean)

  return parts.length ? parts.join(' · ') : '현재 진행 중'
}

function UserIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 12a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4Zm0 2c-4 0-7 2.35-7 5.25 0 .63.5 1.15 1.13 1.15h11.74c.63 0 1.13-.52 1.13-1.15C19 16.35 16 14 12 14Z" />
    </svg>
  )
}

function BookIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5Z" />
    </svg>
  )
}

function PinIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s6-5.4 6-11a6 6 0 0 0-12 0c0 5.6 6 11 6 11Z" />
      <circle cx="12" cy="10" r="2" />
    </svg>
  )
}

function AudioIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 14a8 8 0 0 1 16 0" />
      <path d="M4 14v3a2 2 0 0 0 2 2h1v-7H6a2 2 0 0 0-2 2Z" />
      <path d="M20 14v3a2 2 0 0 1-2 2h-1v-7h1a2 2 0 0 1 2 2Z" />
    </svg>
  )
}

function NoteIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </svg>
  )
}

function CloudIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.5 19H8a5 5 0 1 1 .9-9.9A6 6 0 0 1 20 12.5 3.5 3.5 0 0 1 17.5 19Z" />
    </svg>
  )
}

function InfoIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 17v-5" />
      <path d="M12 8h.01" />
    </svg>
  )
}

function ChevronIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

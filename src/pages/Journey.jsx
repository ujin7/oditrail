import { useNavigate } from 'react-router-dom'
import { PageContent, PageShell } from '../components/layout'
import { useTripStore } from '../stores/tripStore'
import { formatDateYmd } from '../utils/congestion'
import { getCourseCategoryLabel } from '../utils/course'
import { getDisplayCourseItemName, getDisplaySpotName } from '../utils/spotName'
import { countReflectionItems, getTripDisplaySummary } from '../utils/tripSummary'
import { getCourseItemThumbnailInfo, getTripFallbackImage, getTripHeroImage } from '../utils/tripImages'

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
  const hasActiveTrip = Boolean(currentTrip && course.length > 0)
  const currentTripTitle = getDisplaySpotName(
    currentTrip?.spot?.name || currentItem?.rlteTatsNm || 'OdiTrail 여행',
    currentTrip?.spot?.area
  )

  if (currentTrip && course.length > 0 && isTripComplete) {
    return (
      <CompletedJourney
        course={course}
        progressCount={course.length}
        progressPercent={100}
        title={currentTripTitle}
        trip={currentTrip}
        onBack={() => navigate('/')}
        onRecord={() => navigate('/journey-summary')}
      />
    )
  }

  function handleTripAction() {
    navigate(`/course-spot/${safeIndex}`)
  }

  return (
    <PageShell>
      <JourneyPageHero
        active={hasActiveTrip}
        backgroundImage={getTripHeroImage(currentTrip) || getTripFallbackImage()}
      />

      <PageContent className="-mt-3 lg:mt-5">
        {currentTrip && course.length > 0 ? (
          <>
            <section className="ot-card px-4 py-4 lg:px-5">
              <p className="text-xs font-black text-[#075f5b]">진행 중인 여행</p>
              <h2 className="mt-1 text-lg font-black leading-snug text-[#302B29] lg:text-xl">
                {currentTripTitle}
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#6f6259] lg:text-sm">
                {getTripMeta(currentTrip)}
              </p>

              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#8a817a]">
                  <span>{progressCount} / {course.length} 진행 중</span>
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
                className="ot-btn ot-btn-primary mt-4 w-full"
              >
                이어서 여행하기
              </button>
            </section>

            <div className="mt-3 grid grid-cols-1 gap-2.5 lg:grid-cols-2">
              <JourneyFocusCard label="현재 장소" item={currentItem} tone="current" />
              <JourneyFocusCard label="다음 장소" item={nextItem} tone="next" />
            </div>

            <section className="mt-5">
              <p className="mb-3 text-sm font-black text-[#075f5b]">코스 전체 보기</p>
              <div className="flex flex-col divide-y divide-[#F4E8D9] overflow-hidden rounded-[20px] border border-[#F4E8D9] bg-white/78 shadow-[0_10px_22px_rgba(48,43,41,0.04)]">
                {course.map((item, index) => (
                  <JourneyCourseRow
                    key={item.rlteTatsCd || `${item.rlteTatsNm}-${index}`}
                    area={currentTrip?.spot?.area}
                    index={index}
                    item={item}
                    onClick={() => navigate(`/course-spot/${index}`)}
                    safeIndex={safeIndex}
                  />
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

function JourneyCourseRow({ area, index, item, onClick, safeIndex }) {
  const thumbnail = getCourseItemThumbnailInfo(item)
  const imageUrl = thumbnail.url || getTripFallbackImage()

  return (
    <button
      onClick={onClick}
      className="bg-white/0 px-3 py-3 text-left transition-colors hover:bg-[#eef6f1] sm:px-4"
    >
      <div className="grid min-w-0 grid-cols-[3.75rem_minmax(0,1fr)_auto] items-center gap-3">
        <img
          src={imageUrl}
          alt=""
          className={`h-14 w-[3.75rem] rounded-xl bg-[#eef6f1] ${thumbnail.isFallback ? 'object-contain' : 'object-cover'}`}
          loading="lazy"
          decoding="async"
        />
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-black leading-snug text-[#302B29]">
            {index + 1}. {getDisplayCourseItemName(item, area)}
          </p>
          <p className="mt-1 truncate text-xs font-semibold text-[#8a817a]">
            {item.timeLabel || getCourseCategoryLabel(item.rlteCtgryLclsNm)}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${getStepTone(index, safeIndex)}`}>
          {getStepLabel(index, safeIndex)}
        </span>
      </div>
    </button>
  )
}

function CompletedJourney({ course, onBack, onRecord, progressCount, progressPercent, title, trip }) {
  const heroImage = getTripHeroImage(trip) || getTripFallbackImage()
  const meta = getTripMeta(trip)
  const summary = getTripDisplaySummary(trip)
  const audioCount = summary.audioCount
  const reflectionCount = countReflectionItems(trip?.reflection)

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#FFFAF5] pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-12">
      <section className="relative mx-auto min-h-[375px] w-full max-w-[1180px] overflow-hidden bg-[#075f5b] px-5 pb-20 pt-8 text-white shadow-[0_18px_44px_rgba(48,43,41,0.10)] lg:mt-6 lg:rounded-[28px] lg:px-10 lg:pt-10">
        <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/18 to-black/62" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/20 to-transparent" />

        <div className="relative z-10 flex items-center justify-between">
          <button onClick={onBack} className="inline-flex items-center gap-2 rounded-full bg-white/12 px-2 py-2 text-xl font-black text-white backdrop-blur">
            <BackIcon className="h-5 w-5" />
            <span className="text-base">여행</span>
          </button>
        </div>

        <div className="relative z-10 mt-12 max-w-[17rem] lg:mt-16 lg:max-w-xl">
          <p className="text-sm font-black text-[#dff3ec]">{title} 코스를 모두 둘러봤어요.</p>
          <h1 className="mt-3 text-balance-ko text-[36px] font-black leading-tight tracking-normal lg:text-5xl">
            여행이
            <br />
            완료되었습니다
          </h1>
          <p className="mt-3 text-sm font-black text-white/95">{meta}</p>
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-14 w-full max-w-[1180px] px-4 lg:px-10">
        <section className="rounded-[20px] border border-[#F4E8D9] bg-white/96 px-4 py-4 shadow-[0_18px_44px_rgba(48,43,41,0.13)] backdrop-blur lg:px-6">
          <div className="flex items-center justify-between text-sm font-black text-[#302B29]">
            <span className="inline-flex items-center gap-2">
              <FlagIcon className="h-5 w-5 text-[#075f5b]" />
              {progressCount} / {course.length} 완료
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#e9eee9]">
            <div className="h-full rounded-full bg-[#075f5b]" style={{ width: `${progressPercent}%` }} />
          </div>

          <div className="mt-5 grid grid-cols-3 divide-x divide-[#F4E8D9]">
            <CompletedStat icon={<PinIcon className="h-6 w-6" />} value={`${course.length}곳`} label="방문 완료" />
            <CompletedStat icon={<AudioIcon className="h-6 w-6" />} value={`${audioCount}개`} label="오디오 해설" />
            <CompletedStat icon={<NoteIcon className="h-6 w-6" />} value={`${reflectionCount}개`} label="감정 메모" />
          </div>

          <button
            onClick={onRecord}
            className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#075f5b] px-5 text-base font-black text-white shadow-lg shadow-[#075f5b]/15 transition-colors hover:bg-[#044744]"
          >
            오늘의 여행 기록하기
            <span aria-hidden="true">→</span>
          </button>
          <p className="mt-3 text-center text-xs font-semibold leading-relaxed text-[#6f6259]">
            감정과 한 줄 메모를 저장하면<br />
            저장 탭에서 오늘의 여행을 다시 볼 수 있어요.
          </p>
        </section>

        <section className="mt-4 rounded-[20px] border border-[#F4E8D9] bg-white/92 px-4 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-black text-[#302B29]">오늘 걸은 코스</h2>
          </div>
          <ol className="flex flex-col gap-2">
            {course.map((item, index) => (
              <JourneyRouteRow key={item.rlteTatsCd || item.id || `${getDisplayCourseItemName(item)}-${index}`} index={index} item={item} />
            ))}
          </ol>
        </section>
      </main>
    </div>
  )
}

function CompletedStat({ icon, label, value }) {
  return (
    <div className="flex min-w-0 flex-col items-center px-2 text-center">
      <div className="text-[#075f5b]">{icon}</div>
      <p className="mt-1 text-base font-black text-[#302B29]">{value}</p>
      <p className="mt-0.5 text-[11px] font-semibold text-[#6f6259]">{label}</p>
    </div>
  )
}

function JourneyRouteRow({ index, item }) {
  const thumbnail = getCourseItemThumbnailInfo(item)
  const imageUrl = thumbnail.url || getTripFallbackImage()
  const name = getDisplayCourseItemName(item)

  return (
    <li className="grid grid-cols-[2rem_3.5rem_minmax(0,1fr)_1.75rem] items-center gap-3">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e7f3ed] text-sm font-black text-[#302B29]">
        {index + 1}
      </span>
      <img
        src={imageUrl}
        alt=""
        className={`h-9 w-14 rounded-lg ${thumbnail.isFallback ? 'object-contain' : 'object-cover'}`}
        loading="lazy"
      />
      <span className="min-w-0 truncate text-sm font-bold text-[#302B29]">{name}</span>
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#dcefe7] text-[#075f5b]">
        <CheckIcon className="h-4 w-4" />
      </span>
    </li>
  )
}

function JourneyFocusCard({ label, item, tone }) {
  if (!item) {
    return (
      <section className="rounded-2xl border border-dashed border-[#cfe3d9] bg-white/70 px-4 py-3">
        <p className="text-xs font-bold text-[#8a817a]">{label}</p>
        <p className="mt-1 text-sm font-semibold text-[#6f6259]">남은 장소가 없습니다.</p>
      </section>
    )
  }

  const toneClass = tone === 'current'
    ? 'bg-emerald-50 text-emerald-700'
    : 'bg-gray-100 text-gray-500'
  const displayName = getDisplayCourseItemName(item)
  const thumbnail = getCourseItemThumbnailInfo(item)
  const imageUrl = thumbnail.url || getTripFallbackImage()

  return (
    <section className="rounded-2xl border border-[#F4E8D9] bg-white/82 p-3 shadow-[0_8px_18px_rgba(48,43,41,0.04)]">
      <div className="grid min-w-0 grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-3">
        <img
          src={imageUrl}
          alt=""
          className={`h-16 w-[4.5rem] rounded-xl bg-[#eef6f1] ${thumbnail.isFallback ? 'object-contain' : 'object-cover'}`}
          loading="lazy"
          decoding="async"
        />
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#8a817a]">{label}</p>
          <p className="mt-1 line-clamp-2 text-base font-black leading-snug text-[#302B29]">{displayName}</p>
          <p className="mt-1 truncate text-xs font-semibold text-[#8a817a]">
            {item.timeLabel || getCourseCategoryLabel(item.rlteCtgryLclsNm)}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${toneClass}`}>
          {tone === 'current' ? '진행중' : '다음'}
        </span>
      </div>
    </section>
  )
}

function JourneyPageHero({ active, backgroundImage }) {
  return (
    <header className="relative -mx-4 -mt-4 min-h-[218px] overflow-hidden px-5 pb-9 pt-10 lg:mx-0 lg:mt-0 lg:min-h-[230px] lg:rounded-[28px] lg:px-10 lg:pt-10">
      <img src={backgroundImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#FFFAF5]/50 via-[#FFFAF5]/20 to-[#FFFAF5]/78" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#FFFAF5]/64 via-[#FFFAF5]/24 to-transparent" />
      <div className="absolute inset-0 bg-[#075f5b]/8" />
      <div className="relative z-10 pt-5 lg:pt-8">
        <p className="text-sm font-black text-[#075f5b]">OdiTrail</p>
        <h1 className="mt-2 text-[34px] font-black leading-tight text-[#111111] lg:text-5xl">여행</h1>
        <p className="mt-2 max-w-xl text-sm font-semibold leading-relaxed text-[#302B29]">
          {active ? '진행 중인 코스를 이어갈 수 있어요.' : '오늘의 경주 여행을 시작해보세요.'}
        </p>
      </div>
    </header>
  )
}

function EmptyJourney({ onDateSearch, onRegionSelect }) {
  const imageUrl = getTripFallbackImage()

  return (
    <section className="relative overflow-hidden rounded-[20px] border border-[#F4E8D9] bg-white/90 px-4 py-4 text-center shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <div className="relative mx-auto h-24 overflow-hidden rounded-2xl bg-[#e7f3ed] sm:h-32">
        <img src={imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#075f5b]/45 via-[#FFFAF5]/18 to-[#FFFAF5]/35" />
        <MapPinIcon className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 text-white drop-shadow-[0_8px_12px_rgba(48,43,41,0.25)]" />
      </div>

      <div className="mx-auto mt-4 max-w-sm">
        <h2 className="text-lg font-black text-[#302B29]">진행 중인 여행이 없어요</h2>
        <p className="mt-2 text-sm font-semibold leading-relaxed text-[#6f6259]">
          아직 시작한 코스가 없어요.<br />
          오늘의 경주를 새롭게 시작해보세요.
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <button
          onClick={onRegionSelect}
          className="w-full rounded-2xl bg-[#075f5b] px-5 py-3 text-sm font-black text-white shadow-lg shadow-[#075f5b]/15 transition-colors hover:bg-[#044744]"
        >
          관광지 먼저 고르기
        </button>
        <button
          onClick={onDateSearch}
          className="w-full rounded-2xl border border-[#F4E8D9] bg-white px-5 py-3 text-sm font-black text-[#6f6259] transition-colors hover:border-[#cfe3d9] hover:bg-[#eef6f1]"
        >
          날짜 먼저 정하기
        </button>
      </div>
    </section>
  )
}

function getTripMeta(trip) {
  const region = trip?.spot?.area || trip?.spot?.region || '경주'
  const date = trip?.date?.baseYmd ? formatDateYmd(trip.date.baseYmd) : ''
  return [region, date].filter(Boolean).join(' · ') || '경주 여행'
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

function BackIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

function FlagIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 21V5" />
      <path d="M5 5c2-1 4-1 6 0s4 1 6 0v9c-2 1-4 1-6 0s-4-1-6 0" />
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

function CheckIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}

function MapPinIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s6-5.4 6-11a6 6 0 0 0-12 0c0 5.6 6 11 6 11Z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  )
}

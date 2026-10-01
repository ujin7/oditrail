import { useNavigate } from 'react-router-dom'
import { PageContent, PageHeader, PageShell } from '../components/layout'
import { getUserDisplayName, useKakaoAuth } from '../hooks/useKakaoAuth'
import { useTripStore } from '../stores/tripStore'
import { formatDateYmd } from '../utils/congestion'
import { getDisplaySpotName } from '../utils/spotName'
import { getTripDisplaySummary } from '../utils/tripSummary'

export default function My() {
  const navigate = useNavigate()
  const savedTrips = useTripStore(state => state.savedTrips || [])
  const currentTrip = useTripStore(state => state.currentTrip)
  const currentIndex = useTripStore(state => state.currentIndex)
  const clearJourney = useTripStore(state => state.clearJourney)
  const stats = getMyStats(savedTrips)
  const profile = getTravelProfile(stats)
  const currentCourse = currentTrip?.course || []
  const progressCount = currentCourse.length ? Math.min(currentIndex + 1, currentCourse.length) : 0
  const progressPercent = currentCourse.length ? Math.round((progressCount / currentCourse.length) * 100) : 0
  const isCurrentTripComplete = Boolean(currentTrip?.completedAt)
  const { authError, isAuthLoading, loginWithKakao, logout, session, user } = useKakaoAuth('/my')
  const currentTripTitle = getDisplaySpotName(
    currentTrip?.spot?.name || currentCourse[currentIndex]?.rlteTatsNm || 'OdiTrail 여행',
    currentTrip?.spot?.area
  )

  function handleCurrentTripAction() {
    if (!currentCourse.length) return

    if (isCurrentTripComplete) {
      navigate('/journey-summary')
      return
    }

    navigate(`/course-spot/${Math.min(currentIndex, currentCourse.length - 1)}`)
  }

  return (
    <PageShell>
      <PageHeader
        title="마이"
        description="저장 목록이 아니라, 나의 여행 성향과 진행 상태를 모아두었어요."
      />

      <PageContent className="mt-6">
        <section className="mb-5 rounded-3xl border border-yellow-100 bg-[#F4E8D9] px-5 py-5 shadow-sm lg:hidden">
          <p className="text-sm font-black text-gray-950">카카오 계정</p>
          {session ? (
            <>
              <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-gray-600">
                {getUserDisplayName(user)}님으로 로그인했어요.
              </p>
              <button
                onClick={logout}
                disabled={isAuthLoading}
                className="mt-4 w-full rounded-2xl border border-yellow-300 bg-white px-5 py-3 text-sm font-black text-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-gray-600">
                로그인하지 않아도 공개 기능과 튜토리얼은 이용할 수 있어요.
              </p>
              <button
                onClick={loginWithKakao}
                disabled={isAuthLoading}
                className="mt-4 w-full rounded-2xl bg-[#fee500] px-5 py-3 text-sm font-black text-[#191919] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isAuthLoading ? '확인 중...' : '카카오로 시작하기'}
              </button>
            </>
          )}
          {authError && (
            <p className="text-pretty-ko mt-3 text-xs font-bold leading-relaxed text-red-500">
              {authError}
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-emerald-100 bg-white px-5 py-5 shadow-sm lg:px-7 lg:py-7">
          <p className="text-xs font-black text-emerald-700">나의 여행 프로필</p>
          <h2 className="text-balance-ko mt-2 text-2xl font-black text-gray-950 lg:text-3xl">
            {profile.title}
          </h2>
          <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-gray-500">
            {profile.description}
          </p>
        </section>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="flex flex-col gap-4">
            {currentTrip && currentCourse.length > 0 && (
              <section className="rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
                <p className="text-xs font-black text-emerald-700">
                  {isCurrentTripComplete ? '완료한 여행' : '진행 중인 여행'}
                </p>
                <h3 className="mt-2 text-xl font-black text-gray-950">
                  {currentTripTitle}
                </h3>
                <p className="mt-1 text-sm font-semibold text-gray-400">
                  {getCurrentTripMeta(currentTrip)}
                </p>
                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between text-xs font-bold text-gray-400">
                    <span>
                      {progressCount} / {currentCourse.length} {isCurrentTripComplete ? '완료' : '진행 중'}
                    </span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
                <button
                  onClick={handleCurrentTripAction}
                  className="mt-5 w-full rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-black text-white"
                >
                  {isCurrentTripComplete ? '여행 완료 기록하기' : '이어서 여행하기'}
                </button>
                {isCurrentTripComplete && (
                  <p className="text-pretty-ko mt-2 text-xs font-semibold text-gray-400">
                    완료 화면에서 오늘의 감정과 기억에 남은 장소를 저장할 수 있어요.
                  </p>
                )}
              </section>
            )}

            <section className="rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
              <p className="text-sm font-black text-gray-900">내 여행 한눈에 보기</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <MyStat label="저장한 여행" value={`${stats.tripCount}개`} />
                <MyStat label="방문 장소" value={`${stats.totalSpots}곳`} />
                <MyStat label="들은 오디오" value={`${stats.audioCount}개`} />
                <MyStat label="감정 기록" value={`${stats.reflectionCount}개`} />
              </div>
            </section>

            <section className="rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
              <p className="text-sm font-black text-gray-900">나의 여행 취향</p>
              <div className="mt-4 flex flex-col gap-3">
                <PreferenceRow label="자주 남긴 감정" value={stats.favoriteMood || '아직 기록이 없어요'} />
                <PreferenceRow label="많이 걸은 경주 코스" value={stats.favoriteRegion || '여행을 저장하면 보여드려요'} />
                <PreferenceRow label="기억에 남긴 장소" value={stats.favoriteSpot || '감정 기록에서 남길 수 있어요'} />
              </div>
            </section>
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-28">
            <section className="hidden rounded-3xl border border-yellow-100 bg-[#F4E8D9] px-5 py-5 shadow-sm lg:block">
              <p className="text-sm font-black text-gray-950">카카오 계정</p>
              {session ? (
                <>
                  <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-gray-600">
                    {getUserDisplayName(session.user)}님으로 로그인했어요.
                  </p>
                  <button
                    onClick={logout}
                    disabled={isAuthLoading}
                    className="mt-4 w-full rounded-2xl border border-yellow-300 bg-white px-5 py-3 text-sm font-black text-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    로그아웃
                  </button>
                </>
              ) : (
                <>
                  <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-gray-600">
                    카카오로 로그인하면 내 여행 기록을 더 안전하게 이어갈 수 있어요.
                  </p>
                  <button
                    onClick={loginWithKakao}
                    disabled={isAuthLoading}
                    className="mt-4 w-full rounded-2xl bg-[#fee500] px-5 py-3 text-sm font-black text-[#191919] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isAuthLoading ? '확인 중...' : '카카오로 로그인'}
                  </button>
                </>
              )}
              {authError && (
                <p className="text-pretty-ko mt-3 text-xs font-bold leading-relaxed text-red-500">
                  {authError}
                </p>
              )}
            </section>

            <section className="rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
              <p className="text-sm font-black text-gray-900">기록은 저장 탭에서 관리해요</p>
              <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-gray-500">
                마이에서는 내 여행 성향만 보고, 여행 기록 보기/삭제/다시 걷기는 저장 탭에서 이어가요.
              </p>
              <button
                onClick={() => navigate('/saved')}
                className="mt-4 w-full rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-black text-gray-600"
              >
                저장된 여행 보러가기
              </button>
            </section>

            <section className="rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
              <p className="text-sm font-black text-gray-900">설정</p>
              <div className="mt-4 flex flex-col gap-2">
                <button
                  onClick={clearJourney}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-black text-gray-500"
                >
                  진행 중인 여행 초기화
                </button>
                <div className="rounded-2xl bg-gray-50 px-4 py-3">
                  <p className="text-xs font-bold text-gray-400">OdiTrail</p>
                  <p className="mt-1 text-sm font-black text-gray-800">라온과 함께 걷는 경주 오디오 여행</p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </PageContent>
    </PageShell>
  )
}

function MyStat({ label, value }) {
  return (
    <div className="rounded-2xl bg-gray-50 px-4 py-4">
      <p className="text-xs font-bold text-gray-400">{label}</p>
      <p className="mt-1 text-2xl font-black text-gray-950">{value}</p>
    </div>
  )
}

function PreferenceRow({ label, value }) {
  return (
    <div className="rounded-2xl bg-gray-50 px-4 py-3">
      <p className="text-xs font-bold text-gray-400">{label}</p>
      <p className="text-pretty-ko mt-1 text-sm font-black text-gray-800">{value}</p>
    </div>
  )
}

function getMyStats(savedTrips) {
  const summaries = savedTrips.map(getTripDisplaySummary)
  const reflections = savedTrips.map(trip => trip.reflection).filter(reflection =>
    reflection?.mood || reflection?.favoriteSpotName || reflection?.note
  )
  const regions = savedTrips.map(trip => trip?.spot?.area || trip?.spot?.region || '').filter(Boolean)
  const favoriteSpots = reflections.map(reflection => reflection.favoriteSpotName).filter(Boolean)

  return {
    tripCount: savedTrips.length,
    totalSpots: summaries.reduce((sum, summary) => sum + summary.tourSpotCount, 0),
    audioCount: summaries.reduce((sum, summary) => sum + summary.audioCount, 0),
    reflectionCount: reflections.length,
    favoriteMood: getMostFrequent(reflections.map(reflection => reflection.mood).filter(Boolean)),
    favoriteRegion: getMostFrequent(regions),
    favoriteSpot: favoriteSpots[0] || '',
  }
}

function getTravelProfile(stats) {
  if (stats.tripCount === 0) {
    return {
      title: '첫 여행을 기다리는 탐험가',
      description: '여행을 완료하고 저장하면 나의 취향과 발자취가 이곳에 쌓여요.',
    }
  }

  if (stats.audioCount >= stats.totalSpots / 2) {
    return {
      title: '이야기를 들으며 걷는 오디오 산책러',
      description: '장소를 빠르게 소비하기보다, 해설과 분위기를 함께 기억하는 여행을 좋아해요.',
    }
  }

  if (stats.reflectionCount > 0) {
    return {
      title: '순간을 기록하는 감성 여행자',
      description: '다녀온 장소뿐 아니라 그날의 기분과 기억도 함께 남기고 있어요.',
    }
  }

  return {
    title: '천천히 코스를 쌓아가는 여행자',
    description: '저장한 여행이 늘어날수록 나에게 맞는 여행 성향을 더 잘 보여드릴게요.',
  }
}

function getMostFrequent(values) {
  const counts = new Map()

  values.forEach(value => {
    counts.set(value, (counts.get(value) || 0) + 1)
  })

  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || ''
}

function getCurrentTripMeta(trip) {
  const parts = [
    trip.spot?.area,
    trip.date?.baseYmd ? formatDateYmd(trip.date.baseYmd) : '',
  ].filter(Boolean)

  return parts.length ? parts.join(' · ') : '현재 진행 중'
}

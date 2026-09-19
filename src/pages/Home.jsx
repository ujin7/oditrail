// 메인 화면
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CharacterAvatar from '../components/character/CharacterAvatar'
import GuideTeamIntro from '../components/character/GuideTeamIntro'
import Onboarding from '../components/Onboarding'
import Splash from '../components/Splash'
import { GYEONGJU_REGION } from '../data/regions'
import { getRegionCharacter } from '../data/regionCharacters'
import { useTripStore } from '../stores/tripStore'

export default function Home() {
  const navigate = useNavigate()  // 페이지 이동 함수
  const setSelectedRegion = useTripStore(state => state.setSelectedRegion)
  const [entryStep, setEntryStep] = useState(() =>
    localStorage.getItem('oditrail_onboarding_done') ? 'home' : 'splash'
  )
  const character = getRegionCharacter(GYEONGJU_REGION)

  useEffect(() => {
    if (entryStep !== 'splash') return

    const timer = setTimeout(() => setEntryStep('onboarding'), 1000)
    return () => clearTimeout(timer)
  }, [entryStep])

  function handleOnboardingComplete() {
    localStorage.setItem('oditrail_onboarding_done', '1')
    setEntryStep('home')
  }

  function startGyeongjuTrip() {
    setSelectedRegion(GYEONGJU_REGION)
    navigate('/spot-select')
  }

  if (entryStep === 'splash') return <Splash />
  if (entryStep === 'onboarding') return <Onboarding onComplete={handleOnboardingComplete} />

  return (
    <div className="min-h-dvh bg-gray-50 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-7xl lg:bg-transparent lg:px-8 lg:py-8 lg:pb-12">
      <section className="bg-emerald-700 px-5 pb-8 pt-10 text-white lg:rounded-[32px] lg:px-10 lg:pb-12 lg:pt-14 lg:shadow-sm">
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-center">
          <div>
            <p className="text-sm font-bold text-emerald-100">경주 오디오 코스 여행</p>
            <h1 className="text-balance-ko mt-3 text-4xl font-black leading-tight lg:text-6xl">
              라온과 걷는 경주
            </h1>
            <p className="text-pretty-ko mt-4 max-w-2xl text-sm font-semibold leading-relaxed text-emerald-100 lg:text-lg">
              첨성대, 월정교, 불국사처럼 오래된 이야기가 남은 장소를 덜 붐비는 흐름으로 묶어드려요.
              경주의 하루를 오디오 해설과 작은 미션으로 천천히 걸어보세요.
            </p>
            <button
              onClick={startGyeongjuTrip}
              className="mt-7 rounded-2xl bg-white px-5 py-3 text-sm font-black text-emerald-800 shadow-sm transition-colors hover:bg-emerald-50"
            >
              경주 여행 시작하기 ›
            </button>
          </div>

          <div className="hidden justify-self-end lg:block">
            <CharacterAvatar
              character={character}
              mood="guide"
              size="xl"
              imagePreference="hero"
              className="h-56 w-56 rounded-[2rem] bg-white/15"
              borderClassName="border-2 border-white/40"
            />
          </div>
        </div>
      </section>

      <div className="mt-6 px-5 lg:px-0">
        <GuideTeamIntro />
      </div>

      <div className="mt-5 px-5 lg:px-0">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black text-emerald-600">경주 여행 시작 방법</p>
            <h2 className="mt-1 text-lg font-black text-gray-950 lg:text-2xl">오늘의 경주를 어떻게 걸어볼까요?</h2>
          </div>
          <p className="hidden text-sm font-semibold text-gray-400 lg:block">장소 중심 또는 날짜 중심으로 시작해요.</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <button // 장소 기반 관광지 추천
            onClick={startGyeongjuTrip}
            className="group relative min-h-[220px] w-full overflow-hidden rounded-3xl bg-[#1a6b4a] p-6 text-left text-white shadow-sm transition-transform active:scale-[0.99] lg:min-h-[260px] lg:p-8 lg:hover:-translate-y-1 lg:hover:shadow-lg"
          >
            <div className="relative flex h-full flex-col justify-between">
              <div>
                <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-xl font-black text-emerald-800 shadow-sm">
                  경
                </div>
                <p className="mb-3 text-xs font-black text-emerald-100">라온과 떠나는 경주 여행</p>
                <h3 className="text-balance-ko mb-3 text-2xl font-black leading-tight lg:text-4xl">관광지 먼저 고르기</h3>
                <p className="text-pretty-ko max-w-xl text-sm font-semibold leading-relaxed text-emerald-50 lg:text-base">
                  가고 싶은 경주 관광지를 고르면, 라온이 오디오 해설 중심 코스와 덜 붐비는 날짜를 이어서 안내해드려요.
                </p>
              </div>
              <div className="mt-7 inline-flex w-fit items-center rounded-2xl bg-white px-5 py-3 text-sm font-black text-emerald-800 transition-colors group-hover:bg-emerald-50">
                경주 관광지 고르기 ›
              </div>
            </div>
          </button>

          <button // 날짜 기반 관광지 추천
            onClick={() => navigate('/date-search')}
            className="group min-h-[200px] w-full rounded-3xl border border-amber-100 bg-amber-50 p-6 text-left shadow-sm transition-transform active:scale-[0.99] lg:min-h-[260px] lg:p-8 lg:hover:-translate-y-1 lg:hover:shadow-lg"
          >
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-xl font-black text-amber-700 shadow-sm">
                  일
                </div>
                <p className="mb-3 text-xs font-black text-amber-700">혼잡도 기반 추천</p>
                <h3 className="text-balance-ko mb-3 text-2xl font-black leading-tight text-gray-950 lg:text-3xl">날짜로 선택</h3>
                <p className="text-pretty-ko text-sm font-semibold leading-relaxed text-gray-600 lg:text-base">
                  여행 날짜가 먼저 정해졌다면, 그날 경주에서 오디오 해설이 있는 덜 붐비는 장소를 추천받아보세요.
                </p>
              </div>
              <div className="mt-7 inline-flex w-fit items-center rounded-2xl bg-amber-600 px-5 py-3 text-sm font-black text-white transition-colors group-hover:bg-amber-700">
                날짜 기준으로 찾기 ›
              </div>
            </div>
          </button>
        </div>
      </div>

      <div className="mt-6 px-5 lg:px-0">
        <div className="rounded-3xl bg-emerald-50 px-5 py-5 lg:px-8 lg:py-6">
          <p className="mb-3 text-xs font-black text-emerald-700">OdiTrail에서 할 수 있는 것</p>
          <div className="grid gap-2 lg:grid-cols-3">
            <p className="text-sm font-semibold text-emerald-700">경주 관광지 혼잡도 추천</p>
            <p className="text-sm font-semibold text-emerald-700">경주 하루 코스 자동 생성</p>
            <p className="text-sm font-semibold text-emerald-700">라온의 오디오 해설과 여행 기록</p>
          </div>
        </div>
      </div>
    </div>
  )
}

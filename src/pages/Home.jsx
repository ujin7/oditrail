import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CharacterAvatar from '../components/character/CharacterAvatar'
import GuideTeamIntro from '../components/character/GuideTeamIntro'
import Onboarding from '../components/Onboarding'
import Splash from '../components/Splash'
import { GYEONGJU_REGION } from '../data/regions'
import { getRegionCharacter } from '../data/regionCharacters'
import { useTripStore } from '../stores/tripStore'

const gyeongjuSignals = ['첨성대', '월정교', '불국사', '삼릉숲']

export default function Home() {
  const navigate = useNavigate()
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
    <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-7xl lg:px-8 lg:py-8 lg:pb-12">
      <section className="gyeongju-hero relative overflow-hidden px-5 pb-8 pt-10 text-white lg:rounded-[32px] lg:px-10 lg:pb-12 lg:pt-14 lg:shadow-sm">
        <div className="pointer-events-none absolute -right-16 top-10 h-72 w-72 rounded-full border border-white/15" />
        <div className="pointer-events-none absolute right-20 top-28 hidden h-28 w-28 rounded-full border border-[#f4c95d]/35 lg:block" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-2 w-full bg-gradient-to-r from-[#e8ad2d] via-[#f4c95d] to-[#d86a35]" />

        <div className="relative grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center">
          <div>
            <div className="mb-5 flex flex-wrap gap-2">
              {gyeongjuSignals.map(signal => (
                <span key={signal} className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-black text-[#ffe2a3]">
                  {signal}
                </span>
              ))}
            </div>

            <p className="text-sm font-black text-[#ffe2a3]">경주 전용 오디오 코스 여행</p>
            <h1 className="text-balance-ko mt-3 text-4xl font-black leading-tight lg:text-6xl">
              라온과 걷는<br className="hidden sm:block" /> 천년 경주
            </h1>
            <p className="text-pretty-ko mt-4 max-w-2xl text-sm font-semibold leading-relaxed text-[#e8fbf5] lg:text-lg">
              첨성대에서 월정교까지, 경주의 장소들을 오디오 해설과 혼잡도 낮은 날짜 추천으로 엮어드려요.
              관광지를 고르면 라온이 하루 코스와 이야기를 준비해요.
            </p>
            <button
              onClick={startGyeongjuTrip}
              className="mt-7 rounded-2xl bg-[#fff6e8] px-5 py-3 text-sm font-black text-[#075f5b] shadow-sm transition-colors hover:bg-white"
            >
              경주 관광지 고르기
            </button>
          </div>

          <div className="hidden justify-self-end lg:block">
            <div className="gyeongju-paper rounded-[2rem] border border-white/25 p-4 shadow-xl">
              <CharacterAvatar
                character={character}
                mood="guide"
                size="xl"
                imagePreference="hero"
                className="h-60 w-60 rounded-[1.5rem] bg-white/60"
                borderClassName="border-2 border-[#f4c95d]/50"
              />
              <p className="mt-3 text-center text-sm font-black text-[#075f5b]">경주 가이드 라온</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 px-5 lg:px-0">
        <GuideTeamIntro />
      </div>

      <div className="mt-5 px-5 lg:px-0">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black text-[#8a5a18]">여행 시작 방법</p>
            <h2 className="mt-1 text-lg font-black text-[#2b211b] lg:text-2xl">오늘의 경주는 어디서 시작할까요?</h2>
          </div>
          <p className="hidden text-sm font-semibold text-[#7b6046] lg:block">장소 중심 또는 날짜 중심으로 시작해요.</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <button
            onClick={startGyeongjuTrip}
            className="group relative min-h-[220px] w-full overflow-hidden rounded-3xl bg-[#075f5b] p-6 text-left text-white shadow-sm transition-transform active:scale-[0.99] lg:min-h-[260px] lg:p-8 lg:hover:-translate-y-1 lg:hover:shadow-lg"
          >
            <div className="pointer-events-none absolute -right-12 -top-10 h-40 w-40 rounded-full border border-white/15" />
            <div className="relative flex h-full flex-col justify-between">
              <div>
                <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff6e8] text-xl font-black text-[#075f5b] shadow-sm">
                  경
                </div>
                <p className="mb-3 text-xs font-black text-[#ffe2a3]">라온과 떠나는 경주 코스</p>
                <h3 className="text-balance-ko mb-3 text-2xl font-black leading-tight lg:text-4xl">관광지 먼저 고르기</h3>
                <p className="text-pretty-ko max-w-xl text-sm font-semibold leading-relaxed text-[#e8fbf5] lg:text-base">
                  가고 싶은 경주 관광지를 고르면 오디오 해설, 추천 날짜, 하루 동선을 함께 묶어드려요.
                </p>
              </div>
              <div className="mt-7 inline-flex w-fit items-center rounded-2xl bg-[#fff6e8] px-5 py-3 text-sm font-black text-[#075f5b] transition-colors group-hover:bg-white">
                관광지 선택하기
              </div>
            </div>
          </button>

          <button
            onClick={() => navigate('/date-search')}
            className="group min-h-[200px] w-full rounded-3xl border border-[#efcd85] bg-[#fff6e8] p-6 text-left shadow-sm transition-transform active:scale-[0.99] lg:min-h-[260px] lg:p-8 lg:hover:-translate-y-1 lg:hover:shadow-lg"
          >
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-xl font-black text-[#d86a35] shadow-sm">
                  날
                </div>
                <p className="mb-3 text-xs font-black text-[#8a5a18]">혼잡도 기반 추천</p>
                <h3 className="text-balance-ko mb-3 text-2xl font-black leading-tight text-[#2b211b] lg:text-3xl">날짜로 찾기</h3>
                <p className="text-pretty-ko text-sm font-semibold leading-relaxed text-[#5f5248] lg:text-base">
                  여행 날짜가 정해졌다면 그날 경주에서 걷기 좋은 장소와 코스 후보를 추천받아보세요.
                </p>
              </div>
              <div className="mt-7 inline-flex w-fit items-center rounded-2xl bg-[#d86a35] px-5 py-3 text-sm font-black text-white transition-colors group-hover:bg-[#b9532c]">
                날짜 기준으로 찾기
              </div>
            </div>
          </button>
        </div>
      </div>

      <div className="mt-6 px-5 lg:px-0">
        <div className="gyeongju-paper rounded-3xl border border-[#efd39c] px-5 py-5 lg:px-8 lg:py-6">
          <p className="mb-3 text-xs font-black text-[#8a5a18]">OdiTrail에서 할 수 있는 것</p>
          <div className="grid gap-2 lg:grid-cols-3">
            <p className="text-sm font-bold text-[#075f5b]">경주 관광지 30곳 큐레이션</p>
            <p className="text-sm font-bold text-[#075f5b]">혼잡도 낮은 날짜 추천</p>
            <p className="text-sm font-bold text-[#075f5b]">오디오 해설과 여행 기록</p>
          </div>
        </div>
      </div>
    </div>
  )
}

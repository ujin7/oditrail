// 메인 화면
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GuideTeamIntro from '../components/character/GuideTeamIntro'
import Onboarding from '../components/Onboarding'
import Splash from '../components/Splash'

export default function Home() {
  const navigate = useNavigate()  // 페이지 이동 함수
  const [entryStep, setEntryStep] = useState(() =>
    localStorage.getItem('oditrail_onboarding_done') ? 'home' : 'splash'
  )

  useEffect(() => {
    if (entryStep !== 'splash') return

    const timer = setTimeout(() => setEntryStep('onboarding'), 1000)
    return () => clearTimeout(timer)
  }, [entryStep])

  function handleOnboardingComplete() {
    localStorage.setItem('oditrail_onboarding_done', '1')
    setEntryStep('home')
  }

  if (entryStep === 'splash') return <Splash />
  if (entryStep === 'onboarding') return <Onboarding onComplete={handleOnboardingComplete} />

  return (
    <div className="min-h-dvh bg-gray-50 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-7xl lg:bg-transparent lg:px-8 lg:py-8 lg:pb-12">
      <section className="bg-emerald-700 px-5 pb-8 pt-10 text-white lg:rounded-[32px] lg:px-10 lg:pb-12 lg:pt-14 lg:shadow-sm">
        <p className="text-sm font-bold text-emerald-100">지역 캐릭터와 함께 걷는 오디오 여행</p>
        <h1 className="text-balance-ko mt-3 text-4xl font-black leading-tight lg:text-6xl">OdiTrail</h1>
        <p className="text-pretty-ko mt-4 max-w-2xl text-sm font-semibold leading-relaxed text-emerald-100 lg:text-lg">
          지역 가이드가 덜 붐비는 길과 장소의 이야기를 골라드려요. 지도를 보기 전에, 먼저 오늘의 분위기를 골라보세요.
        </p>
      </section>

      <div className="mt-6 px-5 lg:px-0">
        <GuideTeamIntro />
      </div>

      <div className="mt-5 px-5 lg:px-0">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black text-emerald-600">여행 시작 방법</p>
            <h2 className="mt-1 text-lg font-black text-gray-950 lg:text-2xl">어떤 기준으로 떠날까요?</h2>
          </div>
          <p className="hidden text-sm font-semibold text-gray-400 lg:block">지역 중심 또는 날짜 중심으로 선택해요.</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <button // 지역 기반 관광지 추천
            onClick={() => navigate('/region-select')}
            className="group relative min-h-[220px] w-full overflow-hidden rounded-3xl bg-[#1a6b4a] p-6 text-left text-white shadow-sm transition-transform active:scale-[0.99] lg:min-h-[260px] lg:p-8 lg:hover:-translate-y-1 lg:hover:shadow-lg"
          >
            <div className="absolute right-[-44px] top-[-44px] h-40 w-40 rounded-full bg-white/10" />
            <div className="absolute bottom-[-56px] right-8 h-36 w-36 rounded-full bg-emerald-300/20" />
            <div className="relative flex h-full flex-col justify-between">
              <div>
                <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-xl font-black text-emerald-800 shadow-sm">
                  지
                </div>
                <p className="mb-3 text-xs font-black text-emerald-100">가이드와 떠나는 지역 여행</p>
                <h3 className="text-balance-ko mb-3 text-2xl font-black leading-tight lg:text-4xl">지역으로 선택</h3>
                <p className="text-pretty-ko max-w-xl text-sm font-semibold leading-relaxed text-emerald-50 lg:text-base">
                  먼저 지역을 고르면, 해당 지역 가이드가 관광지와 오디오 코스를 안내해드려요.
                </p>
              </div>
              <div className="mt-7 inline-flex w-fit items-center rounded-2xl bg-white px-5 py-3 text-sm font-black text-emerald-800 transition-colors group-hover:bg-emerald-50">
                지역 먼저 고르기 ›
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
                  여행 날짜가 먼저 정해졌다면, 덜 붐비는 지역과 코스를 추천받아보세요.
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
            <p className="text-sm font-semibold text-emerald-700">덜 붐비는 관광지 추천</p>
            <p className="text-sm font-semibold text-emerald-700">하루 코스 자동 생성</p>
            <p className="text-sm font-semibold text-emerald-700">지역 가이드 해설과 여행 기록</p>
          </div>
        </div>
      </div>
    </div>
  )
}

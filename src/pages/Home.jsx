// 메인 화면
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GuideTeamIntro from '../components/character/GuideTeamIntro'
import Onboarding from '../components/Onboarding'
import Splash from '../components/Splash'

export default function Home() {
  const navigate = useNavigate()  // 페이지 이동 함수
  const [entryStep, setEntryStep] = useState('splash')

  useEffect(() => {
    if (entryStep !== 'splash') return

    const timer = setTimeout(() => setEntryStep('onboarding'), 1000)
    return () => clearTimeout(timer)
  }, [entryStep])

  function handleOnboardingComplete() {
    setEntryStep('home')
  }

  if (entryStep === 'splash') return <Splash />
  if (entryStep === 'onboarding') return <Onboarding onComplete={handleOnboardingComplete} />

  return (
    <div className="min-h-dvh bg-gray-50 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-7xl lg:bg-transparent lg:px-8 lg:py-8 lg:pb-12">
      <section className="bg-emerald-700 px-5 pb-10 pt-14 text-white lg:rounded-[32px] lg:px-10 lg:pb-12 lg:pt-14 lg:shadow-sm">
        <p className="text-sm font-bold text-emerald-100">지역 캐릭터와 함께 걷는 오디오 여행</p>
        <h1 className="text-balance-ko mt-3 text-4xl font-black leading-tight lg:text-6xl">OdiTrail</h1>
        <p className="text-pretty-ko mt-4 max-w-2xl text-sm font-semibold leading-relaxed text-emerald-100 lg:text-lg">
          지역 가이드가 덜 붐비는 길과 장소의 이야기를 골라드려요. 지도를 보기 전에, 먼저 오늘의 분위기를 골라보세요.
        </p>
      </section>

      <div className="mt-6 px-5 lg:px-0">
        <GuideTeamIntro />
      </div>

      <div className="mt-5 grid gap-4 px-5 lg:grid-cols-2 lg:px-0">
        <button // 날짜 기반 관광지 추천
          onClick={() => navigate('/date-search')}
          className="w-full rounded-3xl border border-gray-100 bg-white p-6 text-left shadow-sm transition-colors active:bg-emerald-50 lg:p-8 lg:hover:border-emerald-100 lg:hover:shadow-md"
        >
          <p className="mb-3 text-xs font-black text-emerald-600">오늘 걷기 좋은 길</p>
          <h2 className="text-balance-ko mb-2 text-xl font-black text-gray-900 lg:text-2xl">날짜로 여유로운 여행 찾기</h2>
          <p className="text-pretty-ko text-sm leading-relaxed text-gray-500 lg:text-base">
            날짜를 선택하면 지역 가이드가 덜 붐비는 여행지를 골라드려요.
          </p>
          <div className="mt-6 inline-flex items-center text-sm font-black text-emerald-600">
            날짜 선택하기 ›
          </div>
        </button>

        <button // 지역 기반 관광지 추천
          onClick={() => navigate('/region-select')}
          className="w-full rounded-3xl border border-gray-100 bg-white p-6 text-left shadow-sm transition-colors active:bg-emerald-50 lg:p-8 lg:hover:border-emerald-100 lg:hover:shadow-md"
        >
          <p className="mb-3 text-xs font-black text-emerald-600">가이드와 떠나는 지역 여행</p>
          <h2 className="text-balance-ko mb-2 text-xl font-black text-gray-900 lg:text-2xl">지역 캐릭터 먼저 고르기</h2>
          <p className="text-pretty-ko text-sm leading-relaxed text-gray-500 lg:text-base">
            먼저 지역을 고르면, 해당 지역 가이드가 관광지와 오디오 코스를 안내해드려요.
          </p>
          <div className="mt-6 inline-flex items-center text-sm font-black text-emerald-600">
            지역 선택하기 ›
          </div>
        </button>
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

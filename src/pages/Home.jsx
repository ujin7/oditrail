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
    <div className="pb-20 min-h-screen bg-gray-50">
      <div className="bg-emerald-700 text-white px-5 pt-14 pb-10">
        <h1 className="text-4xl font-bold mb-2">OdiTrail</h1>
        <p className="text-emerald-100 text-sm leading-relaxed">
          덜 붐비는 길을 따라, 오디오 해설과 함께 여행해보세요.
        </p>
      </div>

      <div className="px-5 mt-6">
        <GuideTeamIntro />
      </div>

      <div className="px-5 mt-4 flex flex-col gap-4">
        <button // 날짜 기반 관광지 추천
          onClick={() => navigate('/date-search')}
          className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 text-left active:bg-emerald-50 transition-colors"
        >
          <h2 className="text-lg font-bold text-gray-800 mb-1">혼잡도 기반 추천</h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            날짜를 선택하면, 덜 붐비는 오디오 여행지를 추천해드려요.
          </p>
          <div className="mt-4 inline-flex items-center text-emerald-600 text-sm font-medium">
            날짜 선택하기 ›
          </div>
        </button>

        <button // 지역 기반 관광지 추천
          onClick={() => navigate('/region-select')}
          className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 text-left active:bg-emerald-50 transition-colors"
        >
          <h2 className="text-lg font-bold text-gray-800 mb-1">원하는 관광지 직접 선택</h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            가고 싶은 지역과 관광지를 직접 고르고, 날짜별 혼잡도를 확인할 수 있어요.
          </p>
          <div className="mt-4 inline-flex items-center text-emerald-600 text-sm font-medium">
            지역 선택하기 ›
          </div>
        </button>
      </div>

      <div className="px-5 mt-6">
        <div className="bg-emerald-50 rounded-2xl px-5 py-4">
          <p className="text-xs text-emerald-700 font-semibold mb-2">OdiTrail에서 할 수 있는 것</p>
          <div className="flex flex-col gap-2">
            <p className="text-xs text-emerald-600">덜 붐비는 관광지 추천</p>
            <p className="text-xs text-emerald-600">하루 코스 자동 생성</p>
            <p className="text-xs text-emerald-600">관광지 오디오 해설과 여행 기록</p>
          </div>
        </div>
      </div>
    </div>
  )
}

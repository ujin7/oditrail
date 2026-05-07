import { useState } from 'react'
import OnboardingSlide from './OnboardingSlide'

const SLIDES = [
  {
    title: '혼잡하지 않은 여행을 찾아드립니다',
    description: '데이터 기반으로 여유로운 관광지를 추천해요',
  },
  {
    title: '하루 코스를 자동으로 만들어드려요',
    description: '연관 관광지를 연결해 자연스러운 여행 동선을 제공합니다',
  },
  {
    title: '보는 여행에서, 듣는 여행으로',
    description: '관광지마다 제공되는 오디오 해설을 경험해보세요',
  },
]

export default function Onboarding({ onComplete }) {
  const [index, setIndex] = useState(0)
  const isLast = index === SLIDES.length - 1

  function handleNext() {
    if (isLast) {
      onComplete()
      return
    }

    setIndex(prev => prev + 1)
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div className="flex justify-end px-5 pt-10">
        <button onClick={onComplete} className="text-sm text-gray-400">
          건너뛰기
        </button>
      </div>

      <OnboardingSlide
        title={SLIDES[index].title}
        description={SLIDES[index].description}
      />

      <div className="px-5 pb-10">
        <div className="flex justify-center gap-2 mb-6">
          {SLIDES.map((slide, slideIndex) => (
            <span
              key={slide.title}
              className={`w-2 h-2 rounded-full ${
                slideIndex === index ? 'bg-emerald-600' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base"
        >
          {isLast ? '여행 시작하기' : '다음'}
        </button>
      </div>
    </div>
  )
}

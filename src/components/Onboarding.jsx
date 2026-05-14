import { useState } from 'react'
import OnboardingSlide from './OnboardingSlide'

const SLIDES = [
  {
    eyebrow: '지역 가이드',
    title: '캐릭터와 함께 걸어요',
    description: '라온, 하회, 도리가 여행길을 안내해요.',
    scene: 'characters',
  },
  {
    eyebrow: '오디오 여행',
    title: '이야기를 들으며 걸어요',
    description: '장소마다 숨은 이야기를 가볍게 들어보세요.',
    scene: 'audio',
  },
  {
    eyebrow: '하루 코스',
    title: '고르면 코스가 완성돼요',
    description: '관광지와 날짜를 선택하면 여행 코스를 만들어드려요.',
    scene: 'course',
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
    <div className="flex h-dvh min-h-dvh flex-col overflow-hidden bg-white pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:h-[calc(100dvh-5rem)] lg:min-h-0 lg:pb-8">
      <div className="flex shrink-0 justify-end px-5 pt-6 lg:pt-8">
        <button onClick={onComplete} className="text-sm text-gray-400">
          건너뛰기
        </button>
      </div>

      <OnboardingSlide
        eyebrow={SLIDES[index].eyebrow}
        title={SLIDES[index].title}
        description={SLIDES[index].description}
        scene={SLIDES[index].scene}
      />

      <div className="mx-auto w-full max-w-md shrink-0 px-5">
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

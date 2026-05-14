import { useState } from 'react'
import OnboardingSlide from './OnboardingSlide'

const SLIDES = [
  {
    eyebrow: '지역 가이드와 함께',
    title: '캐릭터가 오늘의 여행길을 안내해요',
    description: '경주 라온, 안동 하회, 구미 도리와 함께 지역의 이야기를 따라 걸어요.',
    scene: 'characters',
  },
  {
    eyebrow: '듣고 걷는 여행',
    title: '장소마다 숨은 이야기를 들어보세요',
    description: '오디오 해설과 캐릭터 코멘트로 관광지를 정보가 아닌 장면처럼 만나요.',
    scene: 'audio',
  },
  {
    eyebrow: '내 속도에 맞춘 하루',
    title: '관광지와 날짜를 고르면 코스가 완성돼요',
    description: '혼잡도는 조용히 참고하고, 선택한 장소를 중심으로 여유로운 하루 코스를 만들어요.',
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
    <div className="min-h-screen flex flex-col bg-white">
      <div className="flex justify-end px-5 pt-10">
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

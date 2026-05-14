const SCENES = {
  characters: {
    icon: 'O',
    chips: ['라온', '하회', '도리'],
    caption: '지역마다 다른 가이드',
  },
  audio: {
    icon: '▶',
    chips: ['오디오 해설', '장소 이야기', '천천히 걷기'],
    caption: '듣는 여행 경험',
  },
  course: {
    icon: '✓',
    chips: ['관광지 선택', '날짜 선택', '코스 생성'],
    caption: '부담 없는 단계별 선택',
  },
}

export default function OnboardingSlide({ eyebrow, title, description, scene }) {
  const visual = SCENES[scene] || SCENES.characters

  return (
    <div className="flex flex-1 items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto mb-8 rounded-[2rem] border border-emerald-100 bg-gray-50 px-5 py-6 shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#1a6b4a] text-3xl font-black text-white shadow-md">
            {visual.icon}
          </div>
          <p className="mt-4 text-xs font-black text-emerald-700">{visual.caption}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {visual.chips.map(chip => (
              <span key={chip} className="rounded-full bg-white px-3 py-1 text-xs font-bold text-gray-600 shadow-sm">
                {chip}
              </span>
            ))}
          </div>
        </div>

        <p className="text-sm font-black text-emerald-700">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-black leading-snug text-gray-950">{title}</h2>
        <p className="mt-4 text-sm font-semibold leading-relaxed text-gray-500">{description}</p>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Onboarding from '../components/Onboarding'
import Splash from '../components/Splash'
import heroGyeongjuImage from '../assets/home/hero-gyeongju.webp'
import raonGuideImage from '../assets/characters/raon/guide.webp'
import raonHappyImage from '../assets/characters/raon/happy.webp'
import categoryCultureImage from '../assets/spot-categories/culture.webp'
import categoryHistoryImage from '../assets/spot-categories/history.webp'
import categoryNatureImage from '../assets/spot-categories/nature.webp'
import { GYEONGJU_REGION } from '../data/regions'
import { useTripStore } from '../stores/tripStore'

const serviceFeatures = [
  {
    title: '오디오 해설',
    description: '장소마다 이어지는 경주의 이야기를 라온과 함께 들어요.',
    icon: '♪',
  },
  {
    title: '현장 미션',
    description: '걷는 동안 작은 관찰 미션으로 여행을 더 선명하게 남겨요.',
    icon: '旗',
  },
  {
    title: '여행 기록',
    description: '다녀온 코스와 감상을 나만의 경주 기록으로 보관해요.',
    icon: '▣',
  },
  {
    title: '공유하기',
    description: '좋았던 하루 코스를 함께 여행할 사람에게 가볍게 보내요.',
    icon: '⌯',
  },
]

const categoryCards = [
  {
    title: '역사',
    description: '천년의 시간을 걷다',
    imageUrl: categoryHistoryImage,
  },
  {
    title: '자연',
    description: '숲과 물길 사이에서 쉬어가다',
    imageUrl: categoryNatureImage,
  },
  {
    title: '문화',
    description: '지금도 살아 숨 쉬는 이야기',
    imageUrl: categoryCultureImage,
  },
]

export default function Home() {
  const navigate = useNavigate()
  const setSelectedRegion = useTripStore(state => state.setSelectedRegion)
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

  function startGyeongjuTrip() {
    setSelectedRegion(GYEONGJU_REGION)
    navigate('/spot-select')
  }

  if (entryStep === 'splash') return <Splash />
  if (entryStep === 'onboarding') return <Onboarding onComplete={handleOnboardingComplete} />

  return (
    <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-10">
      <section className="relative min-h-[560px] overflow-hidden bg-[#075f5b] text-white lg:min-h-[350px]">
        <img
          src={heroGyeongjuImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#fff6e8]/88 via-[#fff6e8]/48 to-[#075f5b]/8" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#fff6e8] to-transparent lg:h-12" />

        <div className="relative mx-auto grid min-h-[560px] w-full max-w-[1200px] items-center gap-5 px-5 pb-20 pt-8 lg:min-h-[350px] lg:grid-cols-[minmax(0,1fr)_260px] lg:px-6 lg:pb-10 lg:pt-8">
          <div className="max-w-lg text-[#2b211b]">
            <p className="text-sm font-black text-[#075f5b]">지금, 가장 여유로운 경주 여행</p>
            <h1 className="mt-2 text-balance-ko text-4xl font-black leading-tight tracking-normal sm:text-5xl lg:text-5xl">
              라온과 걷는
              <br />
              <span className="text-[#075f5b]">천년 경주</span>
            </h1>
            <p className="mt-3 max-w-lg text-pretty-ko text-sm font-bold leading-relaxed text-[#3f342c] lg:text-[15px]">
              혼잡도를 고려한 날짜 추천부터 관광지별 오디오 해설, 현장 미션까지
              경주를 더 특별하게 여행하는 방법을 OdiTrail이 안내해요.
            </p>
            <button
              type="button"
              onClick={startGyeongjuTrip}
              className="mt-5 inline-flex items-center gap-3 rounded-2xl bg-[#075f5b] px-5 py-2.5 text-sm font-black text-white shadow-lg shadow-[#075f5b]/20 transition-colors hover:bg-[#044744]"
            >
              경주 관광지 둘러보기
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <div className="relative mx-auto flex w-full max-w-xs items-end justify-center lg:max-w-none lg:justify-end lg:self-end">
            <div className="absolute bottom-2 h-44 w-44 rounded-full bg-[#fff6e8]/70 blur-3xl lg:h-48 lg:w-48" />
            <img
              src={raonGuideImage}
              alt="경주 가이드 라온"
              className="relative w-56 max-w-full translate-y-2 drop-shadow-[0_22px_24px_rgba(43,33,27,0.30)] lg:w-[205px] lg:translate-y-4"
              width="640"
              height="640"
              decoding="async"
            />
          </div>
        </div>
      </section>

      <main className="relative mx-auto -mt-10 w-full max-w-[1200px] px-5 lg:px-6">
        <section className="rounded-3xl border border-[#ead6aa] bg-[#fffaf0]/95 p-3 shadow-[0_14px_36px_rgba(43,33,27,0.09)] backdrop-blur lg:p-4">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,0.9fr)_2.1fr] lg:items-center">
            <div className="flex items-center gap-3">
              <img
                src={raonHappyImage}
                alt="라온"
                className="h-14 w-14 shrink-0 rounded-2xl bg-[#fff6e8] object-contain p-1 shadow-sm lg:h-16 lg:w-16"
                width="640"
                height="640"
                loading="lazy"
                decoding="async"
              />
              <div>
                <p className="text-xs font-black text-[#d86a35]">경주 가이드 라온</p>
                <h2 className="mt-1 text-lg font-black leading-snug text-[#2b211b] lg:text-lg">
                  천년의 이야기를 따라 걷는 하루
                </h2>
                <p className="mt-1 text-sm font-semibold leading-relaxed text-[#6b5a4b] lg:text-xs">
                  라온이 경주 곳곳의 이야기와 여행 흐름을 함께 챙겨드려요.
                </p>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {serviceFeatures.map(feature => (
                <article key={feature.title} className="rounded-2xl border border-[#ead6aa]/80 bg-white/75 px-3 py-3">
                  <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-2xl bg-[#fff6e8] text-base font-black text-[#075f5b]">
                    {feature.icon}
                  </div>
                  <h3 className="text-sm font-black text-[#2b211b]">{feature.title}</h3>
                  <p className="mt-1 text-[10px] font-semibold leading-snug text-[#6b5a4b]">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-5">
          <div className="mb-3 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-black text-[#8a5a18]">여행 시작 방법</p>
              <h2 className="mt-1 text-2xl font-black text-[#2b211b] lg:text-[28px]">오늘의 경주는 어디서 시작할까요?</h2>
            </div>
            <p className="text-sm font-semibold text-[#7b6046]">장소 또는 날짜 중심으로 시작해보세요.</p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <button
              type="button"
              onClick={startGyeongjuTrip}
              className="group relative min-h-[210px] overflow-hidden rounded-3xl bg-[#075f5b] p-5 text-left text-white shadow-sm transition-transform active:scale-[0.99] lg:min-h-[170px] lg:p-5 lg:hover:-translate-y-1 lg:hover:shadow-lg"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#075f5b] via-[#075f5b] to-[#044744]" />
              <div className="absolute -right-6 bottom-0 hidden h-48 w-48 rounded-full bg-[#fff6e8]/10 lg:block" />
              <img
                src={raonGuideImage}
                alt=""
                className="absolute bottom-0 right-2 w-32 object-contain opacity-95 lg:w-32"
                width="640"
                height="640"
                loading="lazy"
                decoding="async"
              />
              <div className="relative max-w-[70%]">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-[#fff6e8] text-lg font-black text-[#075f5b] shadow-sm">
                  ⌖
                </div>
                <p className="mb-3 text-xs font-black text-[#ffe2a3]">원하는 곳부터, 나만의 경주 여행</p>
                <h3 className="text-balance-ko text-2xl font-black leading-tight lg:text-3xl">관광지 먼저 고르기</h3>
                <p className="mt-2 text-pretty-ko text-sm font-semibold leading-relaxed text-[#e8fbf5]">
                  가고 싶은 관광지를 고르면 관련 장소와 함께 하루 코스를 추천해드려요.
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-black text-white">
                  시작하기
                  <span aria-hidden="true">→</span>
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/date-search')}
              className="group relative min-h-[210px] overflow-hidden rounded-3xl border border-[#efcd85] bg-[#fff6e8] p-5 text-left shadow-sm transition-transform active:scale-[0.99] lg:min-h-[170px] lg:p-5 lg:hover:-translate-y-1 lg:hover:shadow-lg"
            >
              <div className="absolute right-6 top-6 h-28 w-28 rounded-full bg-[#f4c95d]/20 blur-2xl" />
              <img
                src={raonHappyImage}
                alt=""
                className="absolute bottom-0 right-3 w-28 object-contain lg:w-[120px]"
                width="640"
                height="640"
                loading="lazy"
                decoding="async"
              />
              <div className="relative max-w-[72%]">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-lg font-black text-[#d86a35] shadow-sm">
                  □
                </div>
                <p className="mb-3 text-xs font-black text-[#8a5a18]">지금, 가장 여유로운 날로</p>
                <h3 className="text-balance-ko text-2xl font-black leading-tight text-[#2b211b] lg:text-3xl">날짜로 찾기</h3>
                <p className="mt-2 text-pretty-ko text-sm font-semibold leading-relaxed text-[#5f5248]">
                  여행 날짜가 정해졌다면 혼잡도를 분석해 방문하기 좋은 장소와 코스를 추천해드려요.
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-black text-[#075f5b]">
                  날짜 추천 보기
                  <span aria-hidden="true">→</span>
                </span>
              </div>
            </button>
          </div>
        </section>

        <section className="mt-5">
          <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-black text-[#8a5a18]">다양한 테마로</p>
              <h2 className="mt-1 text-2xl font-black text-[#2b211b] lg:text-[28px]">경주의 매력을 만나보세요</h2>
            </div>
            <p className="text-sm font-semibold text-[#7b6046]">테마 카드는 현재 소개용으로만 표시됩니다.</p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {categoryCards.map(category => (
              <article key={category.title} className="group relative min-h-[160px] overflow-hidden rounded-3xl shadow-sm lg:min-h-[170px]">
                <img
                  src={category.imageUrl}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  width="320"
                  height="320"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                  <h3 className="text-2xl font-black">{category.title}</h3>
                  <p className="mt-1 text-sm font-bold text-white/90">{category.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

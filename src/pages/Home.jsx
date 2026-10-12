import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Splash from '../components/Splash'
import heroGyeongjuImage from '../assets/home/hero-gyeongju.webp'
import startCardDateBgImage from '../assets/home/start-card-date-bg.webp'
import startCardPlaceBgImage from '../assets/home/start-card-place-bg.webp'
import raonGuideImage from '../assets/characters/raon/guide.webp'
import raonHappyImage from '../assets/characters/raon/happy.webp'
import raonMapImage from '../assets/characters/raon/map.webp'
import categoryCultureImage from '../assets/spot-categories/culture.webp'
import categoryHistoryImage from '../assets/spot-categories/history.webp'
import categoryNatureImage from '../assets/spot-categories/nature.webp'
import { GYEONGJU_REGION } from '../data/regions'
import { useKakaoAuth } from '../hooks/useKakaoAuth'
import { useTripStore } from '../stores/tripStore'

const serviceFeatures = [
  {
    title: '오디오 해설',
    description: '장소마다 이어지는 경주의 이야기를 라온과 함께 들어요.',
    icon: '♪',
  },
  {
    title: '현장 미션',
    description: '작은 관찰 미션으로 여행의 장면을 더 선명하게 남겨요.',
    icon: '旗',
  },
  {
    title: '여행 기록',
    description: '다녀온 코스와 감상을 나만의 경주 기록으로 보관해요.',
    icon: '□',
  },
  {
    title: '공유하기',
    description: '좋았던 하루 코스를 함께 여행할 사람에게 가볍게 보내요.',
    icon: '+',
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
    description: '숲과 물길 사이에서 쉬어가기',
    imageUrl: categoryNatureImage,
  },
  {
    title: '문화',
    description: '지금도 이어지는 이야기',
    imageUrl: categoryCultureImage,
  },
]

const HOME_INTRO_SEEN_KEY = 'oditrail_home_intro_seen'

export default function Home() {
  const navigate = useNavigate()
  const setSelectedRegion = useTripStore(state => state.setSelectedRegion)
  const { authError, isAuthLoading, loginWithKakao, session } = useKakaoAuth('/my')
  const [entryStep, setEntryStep] = useState(() =>
    localStorage.getItem(HOME_INTRO_SEEN_KEY) || localStorage.getItem('oditrail_onboarding_done') ? 'home' : 'splash'
  )

  useEffect(() => {
    if (entryStep !== 'splash') return

    const timer = setTimeout(() => {
      localStorage.setItem(HOME_INTRO_SEEN_KEY, '1')
      setEntryStep('home')
    }, 1000)
    return () => clearTimeout(timer)
  }, [entryStep])

  function startGyeongjuTrip() {
    setSelectedRegion(GYEONGJU_REGION)
    navigate('/spot-select')
  }

  if (entryStep === 'splash') return <Splash />

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[var(--color-background)] pb-[calc(6rem+env(safe-area-inset-bottom))] lg:bg-transparent lg:pb-10">
      <section className="relative min-h-[410px] overflow-hidden bg-[var(--color-primary)] text-white lg:min-h-[340px]">
        <img
          src={heroGyeongjuImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFFAF5]/90 via-[#FFFAF5]/48 to-[#075f5b]/8 lg:from-[#FFFAF5]/92 lg:via-[#FFFAF5]/28 lg:to-transparent" />
        <div className="absolute inset-x-0 -bottom-px h-16 bg-gradient-to-t from-[#FFFAF5] via-[#FFFAF5]/90 to-transparent" />
        <button
          type="button"
          onClick={() => navigate('/my')}
          aria-label="계정 관리"
          className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#F4E8D9] bg-white/88 text-[#075f5b] shadow-[0_10px_22px_rgba(48,43,41,0.08)] backdrop-blur transition-colors hover:bg-white lg:right-8 lg:top-6"
        >
          <UserIcon className="h-6 w-6" />
        </button>

        <div className="relative mx-auto grid min-h-[410px] w-full max-w-[1200px] grid-rows-[1fr_auto] items-center gap-0 px-5 pb-7 pt-6 lg:min-h-[340px] lg:grid-cols-[minmax(0,1fr)_300px] lg:grid-rows-none lg:gap-8 lg:px-8 lg:pb-8 lg:pt-8">
          <div className="max-w-lg text-[#302B29] lg:max-w-xl">
            <p className="text-sm font-black text-[#075f5b]">지금, 가장 여유로운 경주 여행</p>
            <h1 className="mt-2 text-balance-ko text-3xl font-black leading-tight tracking-normal sm:text-4xl lg:text-5xl">
              라온과 걷는
              <br />
              <span className="text-[#075f5b]">천년 경주</span>
            </h1>
            <p className="mt-3 max-w-lg text-pretty-ko text-xs font-bold leading-relaxed text-[#3f342c] sm:text-sm lg:text-[15px]">
              혼잡도를 고려한 날짜 추천부터 관광지별 오디오 해설, 현장 미션까지
              경주를 더 특별하게 여행하는 방법을 OdiTrail이 안내해요.
            </p>
            <button
              type="button"
              onClick={session ? () => navigate('/my') : loginWithKakao}
              disabled={isAuthLoading}
              className="mt-4 inline-flex items-center justify-center rounded-2xl bg-[#fee500] px-4 py-2.5 text-xs font-black text-[#191919] shadow-[0_12px_24px_rgba(48,43,41,0.12)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 lg:mt-5 lg:px-6 lg:text-sm"
            >
              {isAuthLoading ? '확인 중' : session ? '마이페이지로 이동' : '카카오 로그인'}
            </button>
            {authError && (
              <p className="mt-2 max-w-sm text-xs font-bold leading-relaxed text-red-500">
                {authError}
              </p>
            )}
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-xs items-end justify-end pt-4 lg:max-w-none lg:justify-center lg:self-end lg:pt-0">
            <div className="absolute bottom-0 right-4 h-32 w-32 rounded-full bg-[#FFFAF5]/70 blur-3xl lg:h-48 lg:w-48" />
            <img
              src={raonGuideImage}
              alt="경주 가이드 라온"
              className="relative w-36 max-w-full translate-y-0 drop-shadow-[0_18px_20px_rgba(43,33,27,0.28)] sm:w-40 lg:w-[250px] lg:translate-y-3 lg:drop-shadow-[0_22px_24px_rgba(48,43,41,0.28)]"
              width="640"
              height="640"
              decoding="async"
            />
          </div>
        </div>
      </section>

      <main className="relative mx-auto flex w-full max-w-[1200px] flex-col px-4 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-5 lg:px-8 lg:pt-6">
        <section className="ot-panel relative order-2 mt-4 p-3 lg:order-2 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:p-5">
          <div className="grid gap-3 lg:grid-cols-1 lg:items-start">
            <div className="flex items-center gap-3">
              <img
                src={raonHappyImage}
                alt="라온"
                className="h-12 w-12 shrink-0 rounded-2xl bg-[#FFFAF5] object-contain p-1 shadow-sm lg:h-14 lg:w-14"
                width="640"
                height="640"
                loading="lazy"
                decoding="async"
              />
              <div>
                <p className="text-xs font-black text-[#075f5b]">경주 가이드 라온</p>
                <h2 className="mt-1 text-base font-black leading-snug text-[#302B29] lg:text-lg">
                  천년의 이야기를 따라 걷는 하루
                </h2>
                <p className="mt-1 text-xs font-semibold leading-relaxed text-[#88644F] lg:text-xs">
                  라온이 경주 곳곳의 이야기와 여행 흐름을 함께 챙겨드려요.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {serviceFeatures.map(feature => (
                <article key={feature.title} className="ot-card px-3 py-2.5 lg:min-h-[86px] lg:bg-white/70 lg:p-3">
                  <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-2xl bg-[#FFFAF5] text-sm font-black text-[#075f5b] lg:h-8 lg:w-8 lg:bg-[#F4E8D9] lg:text-base">
                    {feature.icon}
                  </div>
                  <h3 className="text-xs font-black text-[#302B29] lg:text-sm">{feature.title}</h3>
                  <p className="mt-1 text-[10px] font-semibold leading-snug text-[#88644F]">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="order-1 mt-4 lg:order-1 lg:col-start-1 lg:row-start-1 lg:mt-0">
          <div className="mb-3 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-black text-[#88644F]">여행 시작 방법</p>
              <h2 className="mt-1 text-2xl font-black text-[#302B29] lg:text-[28px]">오늘의 경주는 어디서 시작할까요?</h2>
            </div>
            <p className="text-sm font-semibold text-[#88644F]">장소 또는 날짜 중심으로 시작해보세요.</p>
          </div>

          <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
            <button
              type="button"
              onClick={startGyeongjuTrip}
              className="ot-card-interactive group relative min-h-[190px] overflow-hidden p-4 text-left text-[#302B29] active:scale-[0.99] lg:min-h-[210px] lg:p-6 lg:hover:-translate-y-1"
            >
              <img
                src={startCardPlaceBgImage}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-65 lg:opacity-95"
                loading="lazy"
                decoding="async"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FFFAF5] via-[#FFFAF5]/86 to-[#FFFAF5]/20 lg:via-[#FFFAF5]/72 lg:to-transparent" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FFFAF5]/50 via-transparent to-transparent lg:from-[#FFFAF5]/18" />
              <img
                src={raonMapImage}
                alt=""
                className="absolute bottom-0 right-2 w-[5.5rem] object-contain opacity-95 lg:right-4 lg:w-24"
                width="640"
                height="640"
                loading="lazy"
                decoding="async"
              />
              <div className="relative max-w-[calc(100%-5.5rem)] pr-3 lg:max-w-[72%] lg:pr-0">
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-2xl bg-[#FFFAF5] text-base font-black text-[#075f5b] shadow-sm lg:bg-white lg:text-[#075f5b]">
                  +
                </div>
                <p className="mb-3 text-xs font-black text-[#075f5b]">원하는 곳부터, 나만의 경주 여행</p>
                <h3 className="text-balance-ko text-2xl font-black leading-tight lg:text-3xl">관광지 먼저 고르기</h3>
                <p className="mt-2 text-pretty-ko text-sm font-semibold leading-snug text-[#5f5248] lg:text-[#88644F]">
                  가고 싶은 곳을 고르면 어울리는 하루 코스를 추천해드려요.
                </p>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-black text-[#075f5b]">
                  시작하기
                  <span aria-hidden="true">→</span>
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/date-search')}
              className="ot-card-interactive group relative min-h-[190px] overflow-hidden p-4 text-left active:scale-[0.99] lg:min-h-[210px] lg:p-6 lg:hover:-translate-y-1"
            >
              <img
                src={startCardDateBgImage}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-55 lg:opacity-95"
                loading="lazy"
                decoding="async"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FFFAF5] via-[#FFFAF5]/86 to-[#FFFAF5]/20 lg:via-[#FFFAF5]/72 lg:to-transparent" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FFFAF5]/50 via-transparent to-transparent lg:from-[#FFFAF5]/18" />
              <img
                src={raonHappyImage}
                alt=""
                className="absolute bottom-0 right-2 w-[5.5rem] object-contain lg:right-4 lg:w-24"
                width="640"
                height="640"
                loading="lazy"
                decoding="async"
              />
              <div className="relative max-w-[calc(100%-5.5rem)] pr-3 lg:max-w-[72%] lg:pr-0">
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-base font-black text-[#075f5b] shadow-sm">
                  □
                </div>
                <p className="mb-3 text-xs font-black text-[#88644F]">지금, 가장 여유로운 날로</p>
                <h3 className="text-balance-ko text-2xl font-black leading-tight text-[#302B29] lg:text-3xl">날짜로 찾기</h3>
                <p className="mt-2 text-pretty-ko text-sm font-semibold leading-snug text-[#5f5248]">
                  날짜를 고르면 비교적 여유로운 장소와 코스를 찾아드려요.
                </p>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-black text-[#075f5b]">
                  날짜 추천 보기
                  <span aria-hidden="true">→</span>
                </span>
              </div>
            </button>
          </div>
        </section>

        <section className="order-3 mt-4 lg:col-span-2 lg:mt-5">
          <div className="mb-3 flex flex-col gap-1.5 [&>p]:hidden lg:mb-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-black text-[#88644F]">다양한 테마로</p>
              <h2 className="mt-1 text-2xl font-black text-[#302B29] lg:text-[28px]">경주의 매력을 만나보세요</h2>
            </div>
          </div>

          <div className="scrollbar-hide -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0 lg:gap-4">
            {categoryCards.map(category => (
              <article key={category.title} className="relative min-h-[130px] w-[78vw] max-w-[320px] shrink-0 snap-start overflow-hidden rounded-2xl shadow-sm lg:min-h-[160px] lg:w-auto lg:max-w-none lg:rounded-3xl">
                <img
                  src={category.imageUrl}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                  width="320"
                  height="320"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white lg:p-5">
                  <h3 className="text-xl font-black lg:text-2xl">{category.title}</h3>
                  <p className="mt-1 text-xs font-bold text-white/90 lg:text-sm">{category.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

function UserIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
      <path d="M5 21a7 7 0 0 1 14 0" />
    </svg>
  )
}

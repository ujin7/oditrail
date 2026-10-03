import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CharacterAvatar from '../components/character/CharacterAvatar'
import { ReflectionForm } from '../components/trip/ReflectionForm'
import TripFootprintList from '../components/trip/TripFootprintList'
import TripSummaryStats from '../components/trip/TripSummaryStats'
import { getRegionCharacter } from '../data/regionCharacters'
import { getUserDisplayName, useKakaoAuth } from '../hooks/useKakaoAuth'
import { useTripStore } from '../stores/tripStore'
import { logHandledError } from '../utils/errors'
import { shareTripToKakao } from '../utils/kakaoShare'
import { logger } from '../utils/logger'
import { MOOD_OPTIONS } from '../utils/reflection'
import { getShareTripErrorMessage, makeSharedTripUrl } from '../utils/shareTrip'
import { createSharedTrip } from '../utils/sharedTrips'
import { getTripDisplaySummary } from '../utils/tripSummary'

export default function JourneySummary() {
  const navigate = useNavigate()
  const [shareStatus, setShareStatus] = useState('')
  const [sharing, setSharing] = useState(false)
  const [mood, setMood] = useState(MOOD_OPTIONS[0])
  const [favoriteSpotName, setFavoriteSpotName] = useState('')
  const [note, setNote] = useState('')
  const [tripTitle, setTripTitle] = useState('')
  const [savePromptVisible, setSavePromptVisible] = useState(false)
  const currentTrip = useTripStore(state => state.currentTrip)
  const clearCurrentTrip = useTripStore(state => state.clearCurrentTrip)
  const saveTrip = useTripStore(state => state.saveTrip)
  const course = currentTrip?.course || []
  const summary = getTripDisplaySummary(currentTrip)
  const character = getRegionCharacter(currentTrip?.spot || course[0])
  const completionMessage = makeCompletionMessage(character, summary)
  const { authError, isAuthLoading, loginWithKakao, session, user } = useKakaoAuth('/journey-summary')

  function handleSaveTrip() {
    if (!currentTrip) return

    if (!session) {
      setSavePromptVisible(true)
      return
    }

    saveTrip(withReflection(currentTrip, { mood, favoriteSpotName, note }, tripTitle || summary.title))
    clearCurrentTrip()
    navigate('/saved')
  }

  function handleSaveWithoutLogin() {
    if (!currentTrip) return

    saveTrip(withReflection(currentTrip, { mood, favoriteSpotName, note }, tripTitle || summary.title))
    clearCurrentTrip()
    navigate('/saved')
  }

  function handleHome() {
    clearCurrentTrip()
    navigate('/')
  }

  async function handleShareTrip() {
    if (!currentTrip || sharing) return

    try {
      setSharing(true)
      setShareStatus('공유 링크를 만들고 있어요.')
      const id = await createSharedTrip(currentTrip)
      const sharedUrl = makeSharedTripUrl(id)
      logger.debug('Kakao share generated sharedUrl:', sharedUrl)
      const result = await shareTripToKakao(currentTrip, sharedUrl)

      setShareStatus(result.fallback ? '카카오 공유를 열지 못해 공유 링크를 복사했어요.' : '')
    } catch (error) {
      logHandledError('공유 링크 생성 실패:', error)
      setShareStatus(getShareTripErrorMessage(error))
    } finally {
      setSharing(false)
    }
  }

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[var(--color-background)] pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <section className="gyeongju-hero relative mx-auto min-h-[360px] w-full overflow-hidden px-5 pb-16 pt-8 text-white shadow-[0_18px_44px_rgba(48,43,41,0.10)] lg:mt-6 lg:max-w-[1180px] lg:rounded-[var(--radius-panel)] lg:px-10 lg:pb-20 lg:pt-12">
        <button
          onClick={() => navigate('/journey')}
          className="relative z-20 inline-flex min-h-0 items-center justify-center rounded-full border border-white/25 bg-white/12 px-4 py-2 text-xs font-black text-white shadow-sm backdrop-blur transition-colors hover:bg-white/20"
        >
          여행으로 돌아가기
        </button>

        <CharacterAvatar
          character={character}
          mood="thanks"
          size="xl"
          className="pointer-events-none absolute right-2 top-[5.7rem] z-10 h-28 w-28 border-0 bg-transparent shadow-none drop-shadow-[0_18px_20px_rgba(0,0,0,0.22)] sm:right-8 sm:h-36 sm:w-36 lg:right-12 lg:top-16 lg:h-44 lg:w-44"
          borderClassName="border-0"
        />

        <div className="relative z-10 mt-10 max-w-[15.5rem] sm:max-w-md lg:mt-14 lg:max-w-2xl">
          <p className="text-sm font-black text-emerald-100">{character.name}과 함께한 여행</p>
          <h1 className="text-balance-ko mt-3 text-[32px] font-black leading-tight lg:text-5xl">
            여행이
            <br />
            완료되었습니다
          </h1>
          <p className="text-pretty-ko mt-4 text-base font-bold leading-relaxed text-emerald-50 lg:max-w-lg">
            {completionMessage}
          </p>
          <p className="mt-4 inline-flex rounded-full bg-white/16 px-3 py-1.5 text-xs font-black text-emerald-50 backdrop-blur">
            {summary.title}
            {summary.dateLabel ? ` · ${summary.dateLabel}` : ''}
          </p>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#044744]/65 to-transparent" />
      </section>

      <main className="relative z-10 mx-auto -mt-8 w-full max-w-[1180px] px-4 lg:px-10">
        <section className="rounded-[24px] border border-[#F4E8D9] bg-white/96 px-5 py-6 shadow-[0_18px_44px_rgba(48,43,41,0.12)] backdrop-blur lg:px-7 lg:py-7">
          <p className="text-sm font-black text-emerald-700">오늘의 기록을 남겨요</p>
          <h2 className="text-balance-ko mt-2 text-2xl font-black text-gray-950">
            어떤 순간이 가장 오래 남았나요?
          </h2>
          <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-gray-500">
            감정과 한 줄 메모를 저장하면 나중에 저장 탭에서 오늘의 여행을 다시 읽을 수 있어요.
          </p>

          <label className="mt-5 block">
            <span className="text-xs font-black text-gray-500">저장할 여행 이름</span>
            <input
              value={tripTitle}
              onChange={event => setTripTitle(event.target.value)}
              placeholder={summary.title}
              className="ot-input mt-2 px-4 py-3"
            />
          </label>

          <ReflectionForm
            course={course}
            value={{ mood, favoriteSpotName, note }}
            onChange={next => {
              setMood(next.mood)
              setFavoriteSpotName(next.favoriteSpotName)
              setNote(next.note)
            }}
          />
        </section>

        <TripSummaryStats
          title="함께 걸은 발자취"
          className="ot-card mt-5 px-5 py-6 lg:px-7 lg:py-7"
          stats={[
            { label: '방문한 장소', value: `${summary.totalCount}곳`, helper: '모두 완료했어요' },
            { label: '들은 이야기', value: `${summary.audioCount}개`, helper: '오디오가 있는 장소' },
            { label: '관광지', value: `${summary.tourSpotCount}곳`, helper: '오늘의 주요 장소' },
            { label: '식사/휴식', value: `${summary.scheduleCount}곳`, helper: '쉬어간 시간' },
          ]}
        />

        <section className="ot-card mt-5 px-5 py-5">
          <div className="flex items-start gap-3">
            <CharacterAvatar character={character} mood="thanks" size="md" />
            <div>
              <p className="text-sm font-black text-gray-900">{character.name}의 한마디</p>
              <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-gray-600">
                오늘 함께 걸었던 장면이 오래 기억에 남길 바라요. 마음에 남은 순간을 짧게 기록해둘까요?
              </p>
            </div>
          </div>
        </section>

        <TripFootprintList
          items={course}
          className="ot-card mt-5 px-5 py-5"
        />

        <div className="mt-6 flex flex-col gap-2">
          {session ? (
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3">
              <p className="text-sm font-black text-emerald-800">
                {getUserDisplayName(user)}님의 기록으로 저장돼요.
              </p>
              <p className="text-pretty-ko mt-1 text-xs font-semibold leading-relaxed text-emerald-700">
                오늘 남긴 감정과 메모를 저장 탭에서 다시 볼 수 있어요.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-yellow-100 bg-[#F4E8D9] px-4 py-4">
              <p className="text-sm font-black text-gray-950">기록을 안전하게 남길까요?</p>
              <p className="text-pretty-ko mt-1 text-xs font-semibold leading-relaxed text-gray-600">
                카카오로 로그인하면 여행 기록을 계정과 함께 이어갈 수 있어요.
              </p>
              {savePromptVisible && (
                <div className="mt-3 flex flex-col gap-2">
                  <button
                    onClick={loginWithKakao}
                    disabled={isAuthLoading}
                    className="w-full rounded-2xl bg-[#fee500] px-5 py-3 text-sm font-black text-[#191919] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isAuthLoading ? '확인 중...' : '카카오로 로그인하고 저장'}
                  </button>
                  <button
                    onClick={handleSaveWithoutLogin}
                    className="w-full rounded-2xl border border-yellow-200 bg-white px-5 py-3 text-sm font-black text-gray-600"
                  >
                    이 기기에만 저장
                  </button>
                </div>
              )}
              {authError && (
                <p className="text-pretty-ko mt-3 text-xs font-bold leading-relaxed text-red-500">
                  {authError}
                </p>
              )}
            </div>
          )}
          <button
            onClick={handleSaveTrip}
            disabled={!currentTrip}
            className="ot-btn ot-btn-primary w-full py-4 disabled:opacity-40"
          >
            여행 기록 저장
          </button>
          <button
            onClick={handleShareTrip}
            disabled={!currentTrip || sharing}
            className="ot-btn ot-btn-secondary w-full py-4 disabled:opacity-40"
          >
            {sharing ? '공유 준비 중' : '여행 공유하기'}
          </button>
          {shareStatus && <p className="text-center text-xs text-gray-400">{shareStatus}</p>}
          <button
            onClick={handleHome}
            className="ot-btn ot-btn-ghost w-full border border-[#F4E8D9] bg-white py-4 text-[#6f6259]"
          >
            홈으로
          </button>
        </div>
      </main>
    </div>
  )
}

function withReflection(trip, reflection, title) {
  return {
    ...trip,
    title: title?.trim() || trip.title,
    reflection: {
      mood: reflection.mood,
      favoriteSpotName: reflection.favoriteSpotName || '',
      note: reflection.note.trim(),
      createdAt: new Date().toISOString(),
    },
  }
}

function makeCompletionMessage(character, summary) {
  const region = character.regionKeyword || summary.title
  return `${character.name}과 함께한 ${region} 여행, 오늘의 이야기를 기록해볼게요.`
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CharacterAvatar from '../components/character/CharacterAvatar'
import { ReflectionForm } from '../components/trip/ReflectionForm'
import TripFootprintList from '../components/trip/TripFootprintList'
import TripSummaryStats from '../components/trip/TripSummaryStats'
import { getRegionCharacter } from '../data/regionCharacters'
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
  const currentTrip = useTripStore(state => state.currentTrip)
  const clearCurrentTrip = useTripStore(state => state.clearCurrentTrip)
  const saveTrip = useTripStore(state => state.saveTrip)
  const course = currentTrip?.course || []
  const summary = getTripDisplaySummary(currentTrip)
  const character = getRegionCharacter(currentTrip?.spot || course[0])
  const completionMessage = makeCompletionMessage(character, summary)

  function handleSaveTrip() {
    if (!currentTrip) return
    saveTrip(withReflection(currentTrip, { mood, favoriteSpotName, note }))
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
    <div className="min-h-screen bg-gray-50 pb-24">
      <section className="relative overflow-hidden bg-emerald-700 px-5 pb-16 pt-12 text-white lg:rounded-b-[2rem] lg:px-10 lg:pb-20 lg:pt-14">
        <button onClick={() => navigate('/journey')} className="text-sm font-semibold text-emerald-100">
          ← 여행으로 돌아가기
        </button>

        <div className="relative z-10 mt-8 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-bold text-emerald-100">{character.name}와 함께한 여행</p>
            <h1 className="text-balance-ko mt-2 text-3xl font-black leading-tight">여행이 완료되었습니다</h1>
            <p className="text-pretty-ko mt-3 text-base font-semibold leading-relaxed text-emerald-50">
              {completionMessage}
            </p>
            <p className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-50">
              {summary.title}
              {summary.dateLabel ? ` · ${summary.dateLabel}` : ''}
            </p>
          </div>

          <CharacterAvatar
            character={character}
            mood="thanks"
            size="xl"
            className="h-28 w-28 rounded-[2rem] border-white/30 bg-white/15 shadow-none sm:h-36 sm:w-36"
            borderClassName="border-2"
          />
        </div>

        <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-white/10" />
      </section>

      <main className="relative z-10 -mt-10 px-5 lg:px-10">
        <TripSummaryStats
          className="rounded-[2rem] border border-gray-100 bg-white px-5 py-6 shadow-lg shadow-slate-200/70 lg:px-7 lg:py-7"
          stats={[
            { label: '방문한 장소', value: `${summary.totalCount}곳`, helper: '모두 완료했어요' },
            { label: '들은 이야기', value: `${summary.audioCount}개`, helper: '오디오가 있는 장소' },
            { label: '관광지', value: `${summary.tourSpotCount}곳`, helper: '오늘의 주요 장소' },
            { label: '식사/휴식', value: `${summary.scheduleCount}곳`, helper: '쉬어간 시간' },
          ]}
        />

        <section className="mt-5 rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
          <div className="flex items-start gap-3">
            <CharacterAvatar character={character} mood="thanks" size="md" />
            <div>
              <p className="text-sm font-black text-gray-900">{character.name}의 한마디</p>
              <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-gray-600">
                오늘 함께 걸은 길이 오래 기억에 남길 바라요. 마음에 남은 순간을 짧게 기록해둘까요?
              </p>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
          <p className="text-sm font-black text-gray-900">오늘의 감정 기록</p>
          <p className="mt-1 text-xs font-semibold text-gray-400">
            저장하면 나의 여행 기록에서 다시 볼 수 있어요.
          </p>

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

        <TripFootprintList
          items={course}
          className="mt-5 rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm"
        />

        <div className="mt-6 flex flex-col gap-2">
          <button
            onClick={handleSaveTrip}
            disabled={!currentTrip}
            className="w-full rounded-2xl bg-emerald-600 px-5 py-4 text-sm font-black text-white disabled:opacity-40"
          >
            여행 기록 저장
          </button>
          <button
            onClick={handleShareTrip}
            disabled={!currentTrip || sharing}
            className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-black text-gray-600 disabled:opacity-40"
          >
            {sharing ? '공유 준비 중' : '여행 공유하기'}
          </button>
          {shareStatus && <p className="text-center text-xs text-gray-400">{shareStatus}</p>}
          <button
            onClick={handleHome}
            className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-black text-gray-500"
          >
            홈으로 돌아가기
          </button>
        </div>
      </main>
    </div>
  )
}

function withReflection(trip, reflection) {
  return {
    ...trip,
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
  return `${character.name}와 함께한 ${region} 여행, 오늘의 이야기를 기록해둘게요.`
}

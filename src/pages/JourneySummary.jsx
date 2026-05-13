import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CharacterAvatar from '../components/character/CharacterAvatar'
import { getRegionCharacter } from '../data/regionCharacters'
import { useTripStore } from '../stores/tripStore'
import { getErrorMessage, logHandledError } from '../utils/errors'
import { shareTripToKakao } from '../utils/kakaoShare'
import { logger } from '../utils/logger'
import { createSharedTrip } from '../utils/sharedTrips'
import { getCourseItemTone, getSummaryItemLabel, getTripDisplaySummary } from '../utils/tripSummary'

const DEFAULT_PUBLIC_SITE_URL = 'https://oditrail.vercel.app'
const MOOD_OPTIONS = ['여유로웠어요', '새로웠어요', '다시 오고 싶어요', '조금 벅찼어요']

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
      const sharedUrl = makeSharedUrl(id)
      logger.debug('Kakao share generated sharedUrl:', sharedUrl)
      const result = await shareTripToKakao(currentTrip, sharedUrl)

      setShareStatus(result.fallback ? '카카오 공유를 열지 못해 공유 링크를 복사했어요.' : '')
    } catch (error) {
      logHandledError('공유 링크 생성 실패:', error)
      setShareStatus(getShareErrorMessage(error))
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
            <h1 className="mt-2 text-3xl font-black leading-tight">여행이 완료되었습니다</h1>
            <p className="mt-3 text-base font-semibold leading-relaxed text-emerald-50">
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
        <section className="rounded-[2rem] border border-gray-100 bg-white px-5 py-6 shadow-lg shadow-slate-200/70 lg:px-7 lg:py-7">
          <p className="text-base font-black text-gray-900">여행 한눈에 보기</p>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <SummaryStat label="방문한 장소" value={`${summary.totalCount}곳`} helper="모두 완료했어요" />
            <SummaryStat label="들은 이야기" value={`${summary.audioCount}개`} helper="오디오가 있는 장소" />
            <SummaryStat label="관광지" value={`${summary.tourSpotCount}곳`} helper="오늘의 주요 장소" />
            <SummaryStat label="식사/휴식" value={`${summary.scheduleCount}곳`} helper="쉬어간 시간" />
          </div>
        </section>

        <section className="mt-5 rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
          <div className="flex items-start gap-3">
            <CharacterAvatar character={character} mood="thanks" size="md" />
            <div>
              <p className="text-sm font-black text-gray-900">{character.name}의 한마디</p>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-gray-600">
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

          <div className="mt-4 grid grid-cols-2 gap-2">
            {MOOD_OPTIONS.map(option => (
              <button
                key={option}
                onClick={() => setMood(option)}
                className={`rounded-2xl border px-4 py-3 text-left text-sm font-bold transition ${
                  mood === option
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-gray-100 bg-white text-gray-500'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <label className="mt-4 block">
            <span className="text-xs font-bold text-gray-500">가장 기억에 남은 장소</span>
            <select
              value={favoriteSpotName}
              onChange={event => setFavoriteSpotName(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-400"
            >
              <option value="">아직 고르지 않았어요</option>
              {course.map((item, index) => (
                <option key={item.rlteTatsCd || `${item.rlteTatsNm}-${index}`} value={item.rlteTatsNm}>
                  {item.rlteTatsNm}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 block">
            <span className="text-xs font-bold text-gray-500">한 줄 기록</span>
            <textarea
              value={note}
              onChange={event => setNote(event.target.value)}
              placeholder="오늘 여행에서 오래 남기고 싶은 순간을 적어보세요."
              className="mt-2 min-h-28 w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-400"
              maxLength={160}
            />
            <span className="mt-1 block text-right text-xs text-gray-300">{note.length}/160</span>
          </label>
        </section>

        <section className="mt-5 rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
          <p className="text-sm font-black text-gray-900">함께 걸은 발자취</p>
          <div className="mt-4 flex flex-col gap-2">
            {course.map((item, index) => (
              <div key={item.rlteTatsCd || `${item.rlteTatsNm}-${index}`} className="flex gap-3 rounded-2xl border border-gray-100 px-4 py-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-black text-emerald-600">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-gray-800">{item.rlteTatsNm}</p>
                      {item.timeLabel && <p className="mt-1 text-xs text-gray-400">{item.timeLabel}</p>}
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-bold ${getCourseItemTone(item)}`}>
                      {getSummaryItemLabel(item)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {course.length === 0 && (
              <p className="py-4 text-center text-sm text-gray-400">방문 기록이 없습니다.</p>
            )}
          </div>
        </section>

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

function SummaryStat({ label, value, helper }) {
  return (
    <div className="rounded-2xl bg-gray-50 px-4 py-4">
      <p className="text-xs font-bold text-gray-400">{label}</p>
      <p className="mt-1 text-2xl font-black text-gray-900">{value}</p>
      <p className="mt-1 text-[11px] font-semibold text-gray-400">{helper}</p>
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

function makeSharedUrl(id) {
  const origin = window.location.origin
  const siteUrl = import.meta.env.VITE_PUBLIC_SITE_URL || (isLocalOrigin(origin) ? DEFAULT_PUBLIC_SITE_URL : origin)
  return `${siteUrl.replace(/\/$/, '')}/shared/${id}`
}

function isLocalOrigin(origin) {
  return origin.includes('localhost') || origin.includes('127.0.0.1')
}

function getShareErrorMessage(error) {
  const message = getErrorMessage(error, '')

  if (message.includes('shared_trips') || message.includes('relation')) {
    return '공유 테이블이 아직 준비되지 않았어요. Supabase에서 shared_trips SQL을 실행해주세요.'
  }

  if (message.includes('permission') || message.includes('policy') || message.includes('row-level security')) {
    return '공유 테이블 권한 설정이 필요해요. shared_trips RLS 정책을 확인해주세요.'
  }

  return '공유 링크를 만들지 못했어요. 잠시 후 다시 시도해주세요.'
}

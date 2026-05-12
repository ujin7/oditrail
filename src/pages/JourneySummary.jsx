import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CharacterGuide from '../components/character/CharacterGuide'
import { useTripStore } from '../stores/tripStore'
import { shareTripToKakao } from '../utils/kakaoShare'
import { createSharedTrip } from '../utils/sharedTrips'
import { getErrorMessage, logHandledError } from '../utils/errors'
import { logger } from '../utils/logger'
import { getCourseItemTone, getSummaryItemLabel, getTripDisplaySummary } from '../utils/tripSummary'
import { getRegionCharacter } from '../data/regionCharacters'

const DEFAULT_PUBLIC_SITE_URL = 'https://oditrail.vercel.app'
const MOOD_OPTIONS = ['여유로웠어요', '적당했어요', '조금 바빴어요']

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
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <h1 className="text-2xl font-bold">여행 완료</h1>
      </div>

      <div className="px-5 mt-10 text-center">
        <p className="text-xl font-bold text-gray-800">여행이 완료되었습니다</p>
        <p className="text-sm text-gray-400 mt-2">
          {summary.title}
          {summary.dateLabel ? ` · ${summary.dateLabel}` : ''}
        </p>

        <div className="mt-6 text-left">
          <CharacterGuide
            character={character}
            message={character.phrases.complete}
            mood="thanks"
          >
            <p className="text-xs font-semibold text-gray-500">
              기억에 남는 순간을 남겨두면 저장된 여행에서 다시 볼 수 있어요.
            </p>
          </CharacterGuide>
        </div>

        <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mt-6 text-left">
          <p className="text-sm font-bold text-gray-800">여행 요약</p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <SummaryStat label="총 장소" value={`${summary.totalCount}곳`} />
            <SummaryStat label="관광지" value={`${summary.tourSpotCount}곳`} />
            <SummaryStat label="공식 오디오" value={`${summary.audioCount}개`} />
            <SummaryStat label="식사/휴식" value={`${summary.scheduleCount}개`} />
          </div>
        </section>

        <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mt-6 text-left">
          <p className="text-sm font-bold text-gray-800">오늘 여행은 어땠나요?</p>
          <p className="text-xs text-gray-400 mt-1">짧게 남겨두면 저장된 여행에서 다시 볼 수 있어요.</p>

          <div className="grid grid-cols-1 gap-2 mt-4">
            {MOOD_OPTIONS.map(option => (
              <button
                key={option}
                onClick={() => setMood(option)}
                className={`text-left rounded-xl px-4 py-3 text-sm font-semibold border transition ${
                  mood === option
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-white border-gray-100 text-gray-500'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <label className="block mt-4">
            <span className="text-xs font-semibold text-gray-500">가장 기억에 남은 장소</span>
            <select
              value={favoriteSpotName}
              onChange={event => setFavoriteSpotName(event.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-emerald-400 mt-2 bg-white"
            >
              <option value="">선택하지 않음</option>
              {course.map((item, index) => (
                <option key={item.rlteTatsCd || `${item.rlteTatsNm}-${index}`} value={item.rlteTatsNm}>
                  {item.rlteTatsNm}
                </option>
              ))}
            </select>
          </label>

          <label className="block mt-4">
            <span className="text-xs font-semibold text-gray-500">한 줄 기록</span>
            <textarea
              value={note}
              onChange={event => setNote(event.target.value)}
              placeholder="오늘 여행을 한 문장으로 남겨보세요."
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-emerald-400 mt-2 min-h-24 resize-none"
              maxLength={160}
            />
            <span className="block text-right text-xs text-gray-300 mt-1">{note.length}/160</span>
          </label>
        </section>

        <div className="text-left mt-6">
          <p className="text-sm font-semibold text-gray-500 mb-3">방문한 관광지 목록</p>
          <div className="flex flex-col gap-2">
            {course.map((item, index) => (
              <div key={item.rlteTatsCd || `${item.rlteTatsNm}-${index}`} className="border border-gray-100 rounded-xl px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{index + 1}. {item.rlteTatsNm}</p>
                    {item.timeLabel && <p className="text-xs text-gray-400 mt-1">{item.timeLabel}</p>}
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-semibold shrink-0 ${getCourseItemTone(item)}`}>
                    {getSummaryItemLabel(item)}
                  </span>
                </div>
              </div>
            ))}
            {course.length === 0 && (
              <p className="text-sm text-gray-400 text-center">방문 기록이 없습니다.</p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-6">
          <button
            onClick={handleSaveTrip}
            disabled={!currentTrip}
            className="w-full bg-white border border-gray-200 text-gray-600 py-3 rounded-xl font-bold text-sm disabled:opacity-40"
          >
            나의 여행 기록에 저장하기
          </button>
          <button
            onClick={handleShareTrip}
            disabled={!currentTrip || sharing}
            className="w-full bg-white border border-gray-200 text-gray-600 py-3 rounded-xl font-bold text-sm disabled:opacity-40"
          >
            {sharing ? '공유 준비 중' : '공유하기'}
          </button>
          {shareStatus && <p className="text-xs text-gray-400">{shareStatus}</p>}
        </div>

        <button
          onClick={handleHome}
          className="w-full bg-emerald-600 text-white px-5 py-3 rounded-xl font-bold text-sm mt-5"
        >
          홈으로 돌아가기
        </button>
      </div>
    </div>
  )
}

function SummaryStat({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-xl px-4 py-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-lg font-bold text-gray-800 mt-1">{value}</p>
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

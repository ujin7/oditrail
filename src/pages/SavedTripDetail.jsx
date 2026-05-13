import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import CharacterAvatar from '../components/character/CharacterAvatar'
import { getRegionCharacter } from '../data/regionCharacters'
import { useTripStore } from '../stores/tripStore'
import { getErrorMessage, logHandledError } from '../utils/errors'
import { shareTripToKakao } from '../utils/kakaoShare'
import { createSharedTrip } from '../utils/sharedTrips'
import {
  getCourseItemTone,
  getSummaryItemLabel,
  getTripDisplaySummary,
  getTripSpots,
} from '../utils/tripSummary'

const DEFAULT_PUBLIC_SITE_URL = 'https://oditrail.vercel.app'
const MOOD_OPTIONS = ['여유로웠어요', '새로웠어요', '다시 오고 싶어요', '조금 벅찼어요']

export default function SavedTripDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [shareStatus, setShareStatus] = useState('')
  const [sharing, setSharing] = useState(false)
  const [editingReflection, setEditingReflection] = useState(false)
  const removeSavedTrip = useTripStore(state => state.removeSavedTrip)
  const saveTrip = useTripStore(state => state.saveTrip)
  const reopenSavedTrip = useTripStore(state => state.reopenSavedTrip)
  const trip = useTripStore(state => (state.savedTrips || []).find(item => item.id === id) || null)
  const [reflectionDraft, setReflectionDraft] = useState(() => makeReflectionDraft(trip?.reflection))

  function handleReopen() {
    const nextIndex = reopenSavedTrip(trip)
    if (nextIndex === null) return
    navigate(`/course-spot/${nextIndex}`)
  }

  function handleRemove() {
    if (!trip) return
    removeSavedTrip(trip.id)
    navigate('/saved')
  }

  function handleStartEditReflection() {
    setReflectionDraft(makeReflectionDraft(trip?.reflection))
    setEditingReflection(true)
  }

  function handleCancelEditReflection() {
    setReflectionDraft(makeReflectionDraft(trip?.reflection))
    setEditingReflection(false)
  }

  function handleSaveReflection() {
    if (!trip) return

    saveTrip({
      ...trip,
      reflection: {
        mood: reflectionDraft.mood,
        favoriteSpotName: reflectionDraft.favoriteSpotName,
        note: reflectionDraft.note.trim(),
        createdAt: trip.reflection?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    })
    setEditingReflection(false)
  }

  async function handleShare() {
    if (!trip || sharing) return

    try {
      setSharing(true)
      setShareStatus('공유 링크를 만들고 있어요.')
      const sharedId = await createSharedTrip(trip)
      const result = await shareTripToKakao(trip, makeSharedUrl(sharedId))
      setShareStatus(result.fallback ? '카카오 공유를 열지 못해 공유 링크를 복사했어요.' : '')
    } catch (error) {
      logHandledError('저장된 여행 공유 실패:', error)
      setShareStatus(getShareErrorMessage(error))
    } finally {
      setSharing(false)
    }
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="bg-emerald-700 px-5 pb-8 pt-12 text-white">
          <button onClick={() => navigate('/saved')} className="mb-2 text-sm font-semibold text-emerald-100">
            ← 저장 목록으로
          </button>
          <h1 className="text-2xl font-black">저장된 여행</h1>
        </div>
        <div className="px-5 pt-10 text-center">
          <p className="text-sm font-semibold text-gray-500">저장된 여행 기록을 찾지 못했습니다.</p>
        </div>
      </div>
    )
  }

  const summary = getTripDisplaySummary(trip)
  const spots = getTripSpots(trip)
  const character = getRegionCharacter(trip?.spot || trip?.course?.[0] || spots[0])

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <section className="relative overflow-hidden bg-emerald-700 px-5 pb-8 pt-12 text-white">
        <button onClick={() => navigate('/saved')} className="text-sm font-semibold text-emerald-100">
          ← 저장 목록으로
        </button>

        <div className="relative z-10 mt-8 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-bold text-emerald-100">
              {character.name}와 함께 걸었던 {character.regionKeyword}
            </p>
            <h1 className="mt-2 text-3xl font-black leading-tight">{summary.title}</h1>
            {summary.dateLabel && (
              <p className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-50">
                {summary.dateLabel}의 여행 기록
              </p>
            )}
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

      <main className="px-5">
        <section className="-mt-5 rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
          <p className="text-sm font-black text-gray-900">여행 한눈에 보기</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <SummaryStat label="총 장소" value={`${summary.totalCount}곳`} helper="함께 걸은 발자취" />
            <SummaryStat label="관광지" value={`${summary.tourSpotCount}곳`} helper="오늘의 주요 장소" />
            <SummaryStat label="공식 오디오" value={`${summary.audioCount}개`} helper="들은 이야기" />
            <SummaryStat label="식사/휴식" value={`${summary.scheduleCount}곳`} helper="쉬어간 시간" />
          </div>
        </section>

        <section className="mt-5 rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-black text-gray-900">그날의 감정 기록</p>
              <p className="mt-1 text-xs font-semibold text-gray-400">
                저장한 여행의 느낌을 나중에 다시 고칠 수 있어요.
              </p>
            </div>
            {!editingReflection && (
              <button
                onClick={handleStartEditReflection}
                className="shrink-0 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-black text-gray-500"
              >
                {hasReflection(trip.reflection) ? '수정' : '추가'}
              </button>
            )}
          </div>

          {editingReflection ? (
            <ReflectionEditor
              course={trip.course || []}
              value={reflectionDraft}
              onChange={setReflectionDraft}
              onCancel={handleCancelEditReflection}
              onSave={handleSaveReflection}
            />
          ) : hasReflection(trip.reflection) ? (
            <div className="mt-4 flex flex-col gap-2">
              {trip.reflection.mood && (
                <ReflectionRow label="오늘의 느낌" value={trip.reflection.mood} />
              )}
              {trip.reflection.favoriteSpotName && (
                <ReflectionRow label="기억에 남은 장소" value={trip.reflection.favoriteSpotName} />
              )}
              {trip.reflection.note && (
                <ReflectionRow label="한 줄 기록" value={trip.reflection.note} />
              )}
            </div>
          ) : (
            <p className="mt-4 text-sm font-semibold text-gray-400">아직 남긴 감정 기록이 없습니다.</p>
          )}
        </section>

        <section className="mt-5 rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
          <div className="flex items-start gap-3">
            <CharacterAvatar character={character} mood="thanks" size="md" />
            <div>
              <p className="text-sm font-black text-gray-900">{character.name}의 한마디</p>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-gray-600">
                이 길을 다시 걷고 싶을 때 언제든 불러주세요. 오늘의 기록이 다음 여행의 시작이 될 거예요.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-5">
          <p className="mb-3 text-sm font-black text-gray-900">함께 걸은 발자취</p>
          <div className="flex flex-col gap-2">
            {spots.map((spot, index) => (
              <div key={spot.id || `${spot.name}-${index}`} className="flex gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-black text-emerald-600">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-gray-800">{spot.name}</p>
                      {spot.timeLabel && <p className="mt-1 text-xs text-gray-400">{spot.timeLabel}</p>}
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-bold ${getCourseItemTone(spot)}`}>
                      {getSummaryItemLabel(spot)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-6 flex flex-col gap-2">
          <button
            onClick={handleReopen}
            disabled={!trip.course?.length}
            className="w-full rounded-2xl bg-emerald-600 px-5 py-4 text-sm font-black text-white disabled:opacity-40"
          >
            이 코스 다시 걷기
          </button>
          <p className="-mt-1 text-center text-xs font-semibold text-gray-400">
            저장된 코스를 마지막 진행 지점부터 다시 열어요.
          </p>
          <button
            onClick={handleShare}
            disabled={sharing}
            className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-black text-gray-600 disabled:opacity-40"
          >
            {sharing ? '공유 준비 중' : '여행 공유하기'}
          </button>
          {shareStatus && <p className="text-center text-xs text-gray-400">{shareStatus}</p>}
          <button
            onClick={handleRemove}
            className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-black text-red-400"
          >
            기록 삭제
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

function ReflectionRow({ label, value }) {
  return (
    <div className="rounded-2xl bg-gray-50 px-4 py-3">
      <p className="text-xs font-bold text-gray-400">{label}</p>
      <p className="mt-1 text-sm font-bold leading-relaxed text-gray-700">{value}</p>
    </div>
  )
}

function ReflectionEditor({ course, value, onChange, onCancel, onSave }) {
  function updateDraft(patch) {
    onChange({
      ...value,
      ...patch,
    })
  }

  return (
    <div className="mt-4">
      <div className="grid grid-cols-2 gap-2">
        {MOOD_OPTIONS.map(option => (
          <button
            key={option}
            onClick={() => updateDraft({ mood: option })}
            className={`rounded-2xl border px-4 py-3 text-left text-sm font-bold transition ${
              value.mood === option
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
          value={value.favoriteSpotName}
          onChange={event => updateDraft({ favoriteSpotName: event.target.value })}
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
          value={value.note}
          onChange={event => updateDraft({ note: event.target.value })}
          placeholder="오늘 여행에서 오래 남기고 싶은 순간을 적어보세요."
          className="mt-2 min-h-28 w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-400"
          maxLength={160}
        />
        <span className="mt-1 block text-right text-xs text-gray-300">{value.note.length}/160</span>
      </label>

      <div className="mt-4 flex gap-2">
        <button
          onClick={onSave}
          className="flex-1 rounded-2xl bg-emerald-600 py-3 text-sm font-black text-white"
        >
          감정 기록 저장
        </button>
        <button
          onClick={onCancel}
          className="flex-1 rounded-2xl border border-gray-200 bg-white py-3 text-sm font-black text-gray-500"
        >
          취소
        </button>
      </div>
    </div>
  )
}

function hasReflection(reflection) {
  return Boolean(reflection?.mood || reflection?.favoriteSpotName || reflection?.note)
}

function makeReflectionDraft(reflection) {
  return {
    mood: reflection?.mood || MOOD_OPTIONS[0],
    favoriteSpotName: reflection?.favoriteSpotName || '',
    note: reflection?.note || '',
  }
}

function makeSharedUrl(sharedId) {
  const origin = window.location.origin
  const siteUrl = import.meta.env.VITE_PUBLIC_SITE_URL || (isLocalOrigin(origin) ? DEFAULT_PUBLIC_SITE_URL : origin)
  return `${siteUrl.replace(/\/$/, '')}/shared/${sharedId}`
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

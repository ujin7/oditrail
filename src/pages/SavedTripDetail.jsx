import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTripStore } from '../stores/tripStore'
import { createSharedTrip } from '../utils/sharedTrips'
import { shareTripToKakao } from '../utils/kakaoShare'
import { getErrorMessage, logHandledError } from '../utils/errors'
import {
  getCourseItemTone,
  getSummaryItemLabel,
  getTripDisplaySummary,
  getTripSpots,
} from '../utils/tripSummary'

const DEFAULT_PUBLIC_SITE_URL = 'https://oditrail.vercel.app'
const MOOD_OPTIONS = ['여유로웠어요', '적당했어요', '조금 바빴어요']

export default function SavedTripDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [shareStatus, setShareStatus] = useState('')
  const [sharing, setSharing] = useState(false)
  const [editingReflection, setEditingReflection] = useState(false)
  const removeSavedTrip = useTripStore(state => state.removeSavedTrip)
  const saveTrip = useTripStore(state => state.saveTrip)
  const setCurrentTrip = useTripStore(state => state.setCurrentTrip)
  const setCurrentIndex = useTripStore(state => state.setCurrentIndex)
  const trip = useTripStore(state => (state.savedTrips || []).find(item => item.id === id) || null)
  const [reflectionDraft, setReflectionDraft] = useState(() => makeReflectionDraft(trip?.reflection))

  function handleReopen() {
    if (!trip?.course?.length) return
    const nextIndex = getSavedTripIndex(trip)
    setCurrentTrip(trip)
    setCurrentIndex(nextIndex)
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
      <div className="pb-20">
        <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
          <button onClick={() => navigate('/saved')} className="text-emerald-300 text-sm mb-2">
            뒤로
          </button>
          <h1 className="text-2xl font-bold">저장된 여행</h1>
        </div>
        <div className="px-5 mt-10 text-center">
          <p className="text-gray-500">저장된 여행 기록을 찾지 못했습니다.</p>
        </div>
      </div>
    )
  }

  const summary = getTripDisplaySummary(trip)
  const spots = getTripSpots(trip)

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <button onClick={() => navigate('/saved')} className="text-emerald-300 text-sm mb-2">
          저장 목록으로
        </button>
        <h1 className="text-2xl font-bold">{summary.title}</h1>
        {summary.dateLabel && <p className="text-emerald-200 text-sm mt-1">{summary.dateLabel}</p>}
      </div>

      <div className="px-5 mt-6">
        <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm">
          <p className="text-sm font-bold text-gray-800">여행 요약</p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <SummaryStat label="총 장소" value={`${summary.totalCount}곳`} />
            <SummaryStat label="관광지" value={`${summary.tourSpotCount}곳`} />
            <SummaryStat label="공식 오디오" value={`${summary.audioCount}개`} />
            <SummaryStat label="식사/휴식" value={`${summary.scheduleCount}개`} />
          </div>
        </section>

        <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mt-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-gray-800">여행 회고</p>
              <p className="text-xs text-gray-400 mt-1">저장한 여행의 느낌을 나중에 다시 고칠 수 있어요.</p>
            </div>
            {!editingReflection && (
              <button
                onClick={handleStartEditReflection}
                className="bg-gray-100 text-gray-500 px-3 py-1.5 rounded-full text-xs font-bold shrink-0"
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
            <div className="flex flex-col gap-2 mt-4">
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
            <p className="text-sm text-gray-400 mt-4">아직 남긴 회고가 없습니다.</p>
          )}
        </section>

        <section className="mt-6">
          <p className="text-sm font-semibold text-gray-500 mb-3">방문 장소</p>
          <div className="flex flex-col gap-2">
            {spots.map((spot, index) => (
              <div key={spot.id || `${spot.name}-${index}`} className="border border-gray-100 rounded-xl px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{index + 1}. {spot.name}</p>
                    {spot.timeLabel && <p className="text-xs text-gray-400 mt-1">{spot.timeLabel}</p>}
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-semibold shrink-0 ${getCourseItemTone(spot)}`}>
                    {getSummaryItemLabel(spot)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-2 mt-6">
          <button
            onClick={handleReopen}
            disabled={!trip.course?.length}
            className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold text-sm disabled:opacity-40"
          >
            여행 다시 열기
          </button>
          <button
            onClick={handleShare}
            disabled={sharing}
            className="w-full bg-white border border-gray-200 text-gray-600 py-3 rounded-xl font-bold text-sm disabled:opacity-40"
          >
            {sharing ? '공유 준비 중' : '공유하기'}
          </button>
          {shareStatus && <p className="text-xs text-gray-400 text-center">{shareStatus}</p>}
          <button
            onClick={handleRemove}
            className="w-full bg-white border border-gray-200 text-red-400 py-3 rounded-xl font-bold text-sm"
          >
            삭제
          </button>
        </div>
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

function ReflectionRow({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-xl px-4 py-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-semibold text-gray-700 mt-1 leading-relaxed">{value}</p>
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
      <div className="grid grid-cols-1 gap-2">
        {MOOD_OPTIONS.map(option => (
          <button
            key={option}
            onClick={() => updateDraft({ mood: option })}
            className={`text-left rounded-xl px-4 py-3 text-sm font-semibold border transition ${
              value.mood === option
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
          value={value.favoriteSpotName}
          onChange={event => updateDraft({ favoriteSpotName: event.target.value })}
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
          value={value.note}
          onChange={event => updateDraft({ note: event.target.value })}
          placeholder="오늘 여행을 한 문장으로 남겨보세요."
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-emerald-400 mt-2 min-h-24 resize-none"
          maxLength={160}
        />
        <span className="block text-right text-xs text-gray-300 mt-1">{value.note.length}/160</span>
      </label>

      <div className="flex gap-2 mt-4">
        <button
          onClick={onSave}
          className="flex-1 bg-emerald-600 text-white py-3 rounded-xl font-bold text-sm"
        >
          회고 저장
        </button>
        <button
          onClick={onCancel}
          className="flex-1 bg-white border border-gray-200 text-gray-500 py-3 rounded-xl font-bold text-sm"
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

function getSavedTripIndex(trip) {
  const courseLength = trip?.course?.length || 0
  if (!courseLength) return 0
  const index = Number(trip?.currentIndex)
  if (!Number.isFinite(index)) return courseLength - 1
  return Math.min(Math.max(index, 0), courseLength - 1)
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

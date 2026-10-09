import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import CharacterAvatar from '../components/character/CharacterAvatar'
import { GreenPageHeader } from '../components/layout'
import { ReflectionForm, ReflectionRows } from '../components/trip/ReflectionForm'
import TripFootprintList from '../components/trip/TripFootprintList'
import TripSummaryStats from '../components/trip/TripSummaryStats'
import { getRegionCharacter } from '../data/regionCharacters'
import { useTripStore } from '../stores/tripStore'
import { logHandledError } from '../utils/errors'
import { shareTripToKakao } from '../utils/kakaoShare'
import { hasReflection, makeReflectionDraft } from '../utils/reflection'
import { getShareTripErrorMessage, makeSharedTripUrl } from '../utils/shareTrip'
import { createSharedTrip } from '../utils/sharedTrips'
import { getTripDisplaySummary, getTripSpots } from '../utils/tripSummary'


export default function SavedTripDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [shareStatus, setShareStatus] = useState('')
  const [sharing, setSharing] = useState(false)
  const [editingReflection, setEditingReflection] = useState(false)
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleDraft, setTitleDraft] = useState('')
  const [confirmingDelete, setConfirmingDelete] = useState(false)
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

  function handleStartEditTitle() {
    setTitleDraft(trip?.title || summary.title)
    setEditingTitle(true)
  }

  function handleCancelEditTitle() {
    setTitleDraft('')
    setEditingTitle(false)
  }

  function handleSaveTitle() {
    const nextTitle = titleDraft.trim()
    if (!trip || !nextTitle) return

    saveTrip({
      ...trip,
      title: nextTitle,
    })
    setEditingTitle(false)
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
      const result = await shareTripToKakao(trip, makeSharedTripUrl(sharedId))
      setShareStatus(result.fallback ? '카카오 공유를 열지 못해 공유 링크를 복사했어요.' : '')
    } catch (error) {
      logHandledError('저장된 여행 공유 실패:', error)
      setShareStatus(getShareTripErrorMessage(error))
    } finally {
      setSharing(false)
    }
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <GreenPageHeader title="저장된 여행" backLabel="저장 목록으로" onBack={() => navigate('/saved')} />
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
    <div className="min-h-screen bg-gray-50 pb-24 lg:mx-auto lg:max-w-[1440px] lg:px-8 lg:py-8">
      <section className="relative overflow-hidden border-b border-emerald-100 bg-white px-5 pb-7 pt-10 lg:rounded-[32px] lg:border lg:px-10 lg:py-10 lg:shadow-sm">
        <button onClick={() => navigate('/saved')} className="text-sm font-semibold text-emerald-700">
          저장 목록으로
        </button>

        <div className="relative z-10 mt-6 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-black text-emerald-700">저장된 여행 기록</p>
            {editingTitle ? (
              <div className="mt-2">
                <label className="block">
                  <span className="sr-only">여행명</span>
                  <input
                    value={titleDraft}
                    onChange={event => setTitleDraft(event.target.value)}
                    maxLength={40}
                    className="w-full rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-xl font-black text-gray-950 outline-none focus:border-emerald-500 sm:text-2xl"
                    autoFocus
                  />
                </label>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={handleSaveTitle}
                    disabled={!titleDraft.trim()}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white disabled:opacity-40"
                  >
                    저장
                  </button>
                  <button
                    onClick={handleCancelEditTitle}
                    className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-black text-gray-500"
                  >
                    취소
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-2 flex items-start gap-2">
                <h1 className="text-balance-ko min-w-0 text-3xl font-black leading-tight text-gray-950">
                  {summary.title}
                </h1>
                <button
                  onClick={handleStartEditTitle}
                  className="mt-1 shrink-0 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-700"
                >
                  이름 변경
                </button>
              </div>
            )}
            <p className="text-pretty-ko mt-3 max-w-xl text-sm font-semibold leading-relaxed text-gray-500">
              저장한 감정과 발자취를 다시 읽어보고, 원할 때 같은 코스를 다시 열 수 있어요.
            </p>
            {summary.dateLabel && (
              <p className="mt-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {summary.dateLabel}의 여행 기록
              </p>
            )}
          </div>

          <CharacterAvatar
            character={character}
            mood="thanks"
            size="xl"
            className="h-24 w-24 rounded-[2rem] border-emerald-100 bg-emerald-50 shadow-none sm:h-32 sm:w-32"
            borderClassName="border"
          />
        </div>

        <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-emerald-50" />
      </section>

      <main className="relative z-10 mt-5 px-5 lg:px-0">
        <TripSummaryStats
          className="rounded-[2rem] border border-gray-100 bg-white px-5 py-6 shadow-sm lg:px-7 lg:py-7"
          stats={[
            { label: '총 장소', value: `${summary.totalCount}곳`, helper: '함께 걸은 발자취' },
            { label: '관광지', value: `${summary.tourSpotCount}곳`, helper: '오늘의 주요 장소' },
            { label: '공식 오디오', value: `${summary.audioCount}개`, helper: '들은 이야기' },
            { label: '식사/휴식', value: `${summary.scheduleCount}곳`, helper: '쉬어간 시간' },
          ]}
        />

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="min-w-0">
            <section className="rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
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
                <ReflectionForm
                  course={trip.course || []}
                  value={reflectionDraft}
                  onChange={setReflectionDraft}
                  footer={(
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={handleSaveReflection}
                        className="flex-1 rounded-2xl bg-emerald-600 py-3 text-sm font-black text-white"
                      >
                        감정 기록 저장
                      </button>
                      <button
                        onClick={handleCancelEditReflection}
                        className="flex-1 rounded-2xl border border-gray-200 bg-white py-3 text-sm font-black text-gray-500"
                      >
                        취소
                      </button>
                    </div>
                  )}
                />
              ) : (
                <ReflectionRows reflection={trip.reflection} />
              )}
            </section>

            <TripFootprintList
              items={trip.course?.length ? trip.course : spots}
              className="mt-5 rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm"
            />
          </div>

          <aside className="flex flex-col gap-5 lg:sticky lg:top-8">
            <section className="rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
              <div className="flex items-start gap-3">
                <CharacterAvatar character={character} mood="thanks" size="md" />
                <div>
                  <p className="text-sm font-black text-gray-900">{character.name}의 한마디</p>
                  <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-gray-600">
                    이 길을 다시 걷고 싶을 때 언제든 불러주세요. 오늘의 기록이 다음 여행의 시작이 될 거예요.
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-emerald-100 bg-white px-5 py-5 shadow-sm">
              <p className="text-sm font-black text-gray-900">기록 액션</p>
              <p className="mt-1 text-xs font-semibold text-gray-400">
                기록을 읽거나, 공유하거나, 같은 코스를 다시 걸을 수 있어요.
              </p>

              <div className="mt-4 flex flex-col gap-2">
                <button
                  onClick={handleReopen}
                  disabled={!trip.course?.length}
                  className="w-full rounded-2xl bg-emerald-600 px-5 py-4 text-sm font-black text-white disabled:opacity-40"
                >
                  이 코스 다시 걷기
                </button>
                <p className="-mt-1 text-center text-xs font-semibold text-gray-400">
                  같은 코스를 처음부터 다시 걸어볼 수 있어요.
                </p>
                <button
                  onClick={handleShare}
                  disabled={sharing}
                  className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-black text-gray-600 disabled:opacity-40"
                >
                  {sharing ? '공유 준비 중' : '여행 공유하기'}
                </button>
                {shareStatus && <p className="text-center text-xs text-gray-400">{shareStatus}</p>}
                {confirmingDelete ? (
                  <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-4">
                    <p className="text-sm font-black text-red-500">이 여행 기록을 삭제할까요?</p>
                    <p className="mt-1 text-xs font-semibold text-red-400">삭제한 기록은 다시 불러올 수 없어요.</p>
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => setConfirmingDelete(false)}
                        className="flex-1 rounded-xl border border-red-100 bg-white py-3 text-xs font-black text-gray-500"
                      >
                        취소
                      </button>
                      <button
                        onClick={handleRemove}
                        className="flex-1 rounded-xl bg-red-500 py-3 text-xs font-black text-white"
                      >
                        삭제하기
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmingDelete(true)}
                    className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-black text-red-400"
                  >
                    기록 삭제
                  </button>
                )}
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )
}

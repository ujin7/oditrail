import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import CharacterGuide from '../components/character/CharacterGuide'
import { GreenPageHeader } from '../components/layout'
import BestDateButton from '../components/spot/BestDateButton'
import CreateCourseButton from '../components/spot/CreateCourseButton'
import DateChoiceGrid from '../components/spot/DateChoiceGrid'
import SpotNoticeBanner from '../components/spot/SpotNoticeBanner'
import { getRegionCharacter } from '../data/regionCharacters'
import { useTripStore } from '../stores/tripStore'
import { getErrorMessage } from '../utils/errors'
import { getDisplaySpotName } from '../utils/spotName'

export default function SpotDateSelect() {
  const navigate = useNavigate()
  const selectedSpot = useTripStore(state => state.selectedSpot)
  const selectedRegion = useTripStore(state => state.selectedRegion)
  const setSelectedDateState = useTripStore(state => state.setSelectedDate)
  const [calendar, setCalendar] = useState([])
  const [selectedDate, setSelectedDate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const character = getRegionCharacter(selectedSpot || selectedRegion)
  const selectedSpots = selectedSpot?.selectedSpots || []
  const centerSpot = normalizeCenterSpot(selectedSpot)
  const bestDate = getBestDate(calendar)
  const hasCongestionData = calendar.some(hasValidCongestionRate)
  const selectedSpotName = getDisplaySpotName(selectedSpot?.name, selectedRegion?.name)

  const loadCalendar = useCallback(async () => {
    if (!selectedSpot?.areaCd || !selectedSpot?.signguCd || !selectedSpot?.name) {
      setError('날짜를 선택할 관광지 정보가 부족합니다. 관광지를 다시 선택해주세요.')
      setLoading(false)
      return
    }

    try {
      const items = await getSpotList({
        areaCd: selectedSpot.areaCd,
        signguCd: selectedSpot.signguCd,
      })
      setCalendar(getCalendar(items, selectedSpot.name))
    } catch (caughtError) {
      setError(getErrorMessage(caughtError, '날짜별 혼잡도 정보를 불러오지 못했습니다.'))
    } finally {
      setLoading(false)
    }
  }, [selectedSpot])

  useEffect(() => {
    if (!selectedSpot) {
      navigate('/spot-select', { replace: true })
      return
    }

    const timer = setTimeout(loadCalendar, 0)
    return () => clearTimeout(timer)
  }, [loadCalendar, navigate, selectedSpot])

  function handleConfirm() {
    if (!selectedDate) return
    setSelectedDateState(selectedDate)
    navigate('/result')
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-gray-400">날짜 정보를 불러오는 중...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center px-5">
        <div className="text-center">
          <p className="text-sm font-semibold text-red-400">{error}</p>
          <button
            onClick={() => navigate('/spot-select')}
            className="mt-4 rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-black text-gray-500"
          >
            관광지 다시 선택
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-[1440px] lg:px-8 lg:py-8 lg:pb-12">
      <GreenPageHeader
        title="날짜 선택"
        description="여행 날짜를 고르면 경주 코스를 만들어드려요."
        backLabel="관광지 다시 선택"
        onBack={() => navigate('/spot-select')}
      />

      <div className="mt-5 px-5 lg:px-0">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div>
            <div className="mb-4">
              <CharacterGuide
                character={character}
                message={`${selectedSpotName}을 중심으로 날짜를 골라볼게요. 선택한 장소들은 코스 후보로 함께 반영할게요.`}
                mood="guide"
              />
            </div>

            <section className="mb-4 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm lg:hidden">
              <p className="text-xs font-semibold text-gray-400">선택한 코스 후보</p>
              <h2 className="mt-1 text-lg font-black text-gray-900">{selectedSpotName}</h2>
              {selectedSpots.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedSpots.map(spot => (
                    <span key={spot.name} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      {getDisplaySpotName(spot.name, selectedRegion?.name)}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {calendar.length === 0 && (
              <SpotNoticeBanner
                title="혼잡도 데이터 없이 날짜를 선택해요."
                body="이 관광지는 날짜별 혼잡도 정보가 부족해요. 원하는 날짜를 고르면 코스를 만들어드릴게요."
              />
            )}

            <div className="lg:hidden">
              <BestDateButton bestDate={bestDate} onSelect={setSelectedDate} />
            </div>

            <DateChoiceGrid
              calendar={calendar}
              selectedDate={selectedDate}
              recommendedDate={bestDate}
              onSelect={setSelectedDate}
            />

            <div className="lg:hidden">
              <CreateCourseButton
                selectedDate={selectedDate}
                centerSpot={centerSpot}
                onConfirm={handleConfirm}
              />
            </div>
          </div>

          <aside className="hidden lg:sticky lg:top-28 lg:block">
            <div className="rounded-[28px] border border-gray-100 bg-white p-6 shadow-sm">
              <p className="text-xs font-black text-emerald-700">날짜 선택 요약</p>
              <h2 className="mt-2 text-2xl font-black text-gray-950">{selectedSpotName}</h2>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-gray-500">
                {hasCongestionData
                  ? '혼잡도 정보를 참고해 선택한 장소들을 하루 코스로 묶어드려요.'
                  : '원하는 날짜를 고르면 선택한 장소들을 하루 코스로 묶어드려요.'}
              </p>

              {selectedSpots.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {selectedSpots.map(spot => (
                    <span key={spot.name} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      {getDisplaySpotName(spot.name, selectedRegion?.name)}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-5">
                <BestDateButton bestDate={bestDate} onSelect={setSelectedDate} />
              </div>

              <CreateCourseButton
                selectedDate={selectedDate}
                centerSpot={centerSpot}
                onConfirm={handleConfirm}
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

function getCalendar(items, spotName) {
  const matchedItems = items
    .filter(item => isSameSpotName(item.tAtsNm, spotName))
    .sort((a, b) => a.baseYmd.localeCompare(b.baseYmd))

  return matchedItems.length > 0 ? matchedItems : createFallbackCalendar(spotName)
}

function getBestDate(calendar) {
  const datedRates = calendar.filter(hasValidCongestionRate)
  if (!datedRates.length) return null
  return datedRates.reduce((best, item) => (Number(best.cnctrRate) < Number(item.cnctrRate) ? best : item))
}

function hasValidCongestionRate(item) {
  if (item?.isFallbackDate) return false
  if (item?.cnctrRate === null || item?.cnctrRate === undefined || item?.cnctrRate === '') return false
  return Number.isFinite(Number(item.cnctrRate))
}

function normalizeCenterSpot(spot) {
  if (!spot) return null
  return {
    ...spot,
    tAtsNm: spot.name,
  }
}

function isSameSpotName(a, b) {
  const first = normalizeComparableName(a)
  const second = normalizeComparableName(b)
  if (!first || !second) return false

  return first === second ||
    (first.length >= 4 && second.includes(first)) ||
    (second.length >= 4 && first.includes(second))
}

function normalizeComparableName(value = '') {
  return String(value)
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/경주시|경주/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .trim()
    .toLowerCase()
}

function createFallbackCalendar(spotName) {
  return Array.from({ length: 30 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() + index)
    const baseYmd = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('')

    return {
      baseYmd,
      cnctrRate: null,
      tAtsNm: spotName,
      isFallbackDate: true,
    }
  })
}

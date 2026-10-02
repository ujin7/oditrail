import { useCallback, useEffect, useMemo, useState } from 'react'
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
import {
  formatCongestionRate,
  formatDateYmd,
  getCongestionColor,
  getCongestionLabel,
  parseCongestionRate,
} from '../utils/congestion'
import { getErrorMessage } from '../utils/errors'
import { getDisplaySpotName } from '../utils/spotName'

const FALLBACK_DAY_COUNT = 30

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
  const selectedSpots = useMemo(() => getSelectedSpots(selectedSpot), [selectedSpot])
  const centerSpot = normalizeCenterSpot(selectedSpot)
  const bestDate = getBestDate(calendar)
  const hasCongestionData = calendar.some(item => item.availableCount > 0)
  const selectedSpotName = getDisplaySpotName(selectedSpot?.name, selectedRegion?.name)

  const loadCalendar = useCallback(async () => {
    if (!selectedSpot?.areaCd || !selectedSpot?.signguCd || selectedSpots.length === 0) {
      setError('날짜를 선택할 관광지 정보가 부족합니다. 관광지를 다시 선택해주세요.')
      setLoading(false)
      return
    }

    try {
      const items = await getSpotList({
        areaCd: selectedSpot.areaCd,
        signguCd: selectedSpot.signguCd,
      })
      setCalendar(createCalendar(items, selectedSpots))
    } catch (caughtError) {
      setError(getErrorMessage(caughtError, '날짜별 혼잡도 정보를 불러오지 못했습니다.'))
    } finally {
      setLoading(false)
    }
  }, [selectedSpot, selectedSpots])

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
    <div className="min-h-dvh px-4 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-[1440px] lg:px-8 lg:py-8 lg:pb-12">
      <GreenPageHeader
        title="날짜 선택"
        description="선택한 관광지들의 날짜별 혼잡도를 함께 확인합니다."
        backLabel="관광지 다시 선택"
        onBack={() => navigate('/spot-select')}
        className="rounded-[28px]"
      />

      <div className="mx-auto mt-5 w-full max-w-[1320px] lg:px-0">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div>
            <div className="mb-4">
              <CharacterGuide
                character={character}
                message={`${selectedSpotName}을 포함해 선택한 ${selectedSpots.length}곳의 날짜별 혼잡도를 같이 볼게요.`}
                mood="guide"
              />
            </div>

            <section className="mb-4 rounded-2xl border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)] lg:hidden">
              <p className="text-xs font-black text-[#075f5b]">선택한 코스 후보</p>
              <h2 className="mt-1 text-lg font-black text-[#302B29]">{selectedSpotName}</h2>
              <SelectedSpotChips spots={selectedSpots} regionName={selectedRegion?.name} />
            </section>

            {!hasCongestionData && (
              <SpotNoticeBanner
                title="혼잡도 데이터 없이 날짜를 선택해요."
                body="선택한 관광지들의 날짜별 혼잡도 정보가 부족해요. 원하는 날짜를 고르면 코스를 만들어드릴게요."
              />
            )}

            {hasCongestionData && !bestDate && (
              <SpotNoticeBanner
                title="추천 방문일은 숨겼어요."
                body="같은 관광지 집합으로 비교할 수 있는 날짜가 부족해요. 날짜별 상태를 참고해 자유롭게 선택해주세요."
                tone="emerald"
              />
            )}

            <div className="lg:hidden">
              <BestDateButton bestDate={bestDate} onSelect={setSelectedDate} />
            </div>

            <DateChoiceGrid
              calendar={calendar}
              selectedDate={selectedDate}
              recommendedDate={bestDate}
              totalSpotCount={selectedSpots.length}
              onSelect={setSelectedDate}
            />

            <div className="lg:hidden">
              <DateSummaryPanel selectedDate={selectedDate} selectedSpots={selectedSpots} />
            </div>

            <div className="lg:hidden">
              <CreateCourseButton
                selectedDate={selectedDate}
                centerSpot={centerSpot}
                onConfirm={handleConfirm}
              />
            </div>
          </div>

          <aside className="hidden lg:sticky lg:top-28 lg:block">
            <div className="rounded-[28px] border border-[#F4E8D9] bg-white/88 p-6 shadow-[0_18px_44px_rgba(48,43,41,0.08)] backdrop-blur">
              <DateSummaryPanel
                selectedDate={selectedDate}
                selectedSpots={selectedSpots}
                regionName={selectedRegion?.name}
                title={selectedSpotName}
              />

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

function DateSummaryPanel({ selectedDate, selectedSpots, regionName, title }) {
  if (!selectedDate) {
    return (
      <section className="mb-5 rounded-2xl border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)] lg:mb-0 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
        <p className="text-xs font-black text-[#075f5b]">날짜 선택 요약</p>
        <h2 className="mt-2 text-2xl font-black text-[#302B29]">{title || '선택한 관광지'}</h2>
        <p className="mt-2 text-sm font-semibold leading-relaxed text-[#6f6259]">
          날짜를 선택하면 종합 혼잡도와 관광지별 혼잡도를 여기서 확인할 수 있어요.
        </p>
        <SelectedSpotChips spots={selectedSpots} regionName={regionName} />
      </section>
    )
  }

  const hasRate = hasValidRate(selectedDate.averageRate)

  return (
    <section className="mb-5 rounded-2xl border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)] lg:mb-0 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
      <p className="text-xs font-black text-[#075f5b]">선택한 날짜</p>
      <div className="mt-2 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-[#302B29]">{formatDateYmd(selectedDate.baseYmd)}</h2>
          <p className="mt-1 text-sm font-semibold text-[#6f6259]">
            {selectedDate.totalCount}곳 중 {selectedDate.availableCount || 0}곳의 혼잡도 정보를 확인했어요.
          </p>
        </div>
        <span className={`shrink-0 rounded-2xl px-3 py-2 text-sm font-black ${
          hasRate ? getCongestionColor(selectedDate.averageRate) : 'bg-[#f3f0ec] text-[#8a817a]'
        }`}>
          {hasRate ? getCongestionLabel(selectedDate.averageRate) : '혼잡도 정보 없음'}
        </span>
      </div>

      {hasRate && (
        <div className="mt-4 rounded-2xl bg-[#eef6f1] px-4 py-3">
          <p className="text-xs font-bold text-[#075f5b]">종합 혼잡도</p>
          <p className="mt-1 text-2xl font-black text-[#075f5b]">{formatCongestionRate(selectedDate.averageRate)}</p>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-[#4f776d]">
            정보가 있는 관광지만 단순 평균으로 요약했으며, 정보 없는 관광지는 계산에서 제외했어요.
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2">
        {(selectedDate.spotCongestion || []).map(spot => {
          const spotHasRate = hasValidRate(spot.cnctrRate)

          return (
            <div
              key={spot.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#F4E8D9] bg-white px-4 py-3"
            >
              <p className="min-w-0 flex-1 truncate text-sm font-black text-[#302B29]">
                {getDisplaySpotName(spot.name, regionName)}
              </p>
              <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-black ${
                spotHasRate ? getCongestionColor(spot.cnctrRate) : 'bg-[#f3f0ec] text-[#8a817a]'
              }`}>
                {spotHasRate ? `${formatCongestionRate(spot.cnctrRate)} · ${getCongestionLabel(spot.cnctrRate)}` : '혼잡도 정보 없음'}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function SelectedSpotChips({ spots, regionName }) {
  if (!spots.length) return null

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {spots.map(spot => (
        <span key={spot.id} className="rounded-full bg-[#eef6f1] px-3 py-1 text-xs font-bold text-[#075f5b]">
          {getDisplaySpotName(spot.name, regionName)}
        </span>
      ))}
    </div>
  )
}

function getSelectedSpots(spot) {
  if (!spot) return []

  const candidates = spot.selectedSpots?.length ? spot.selectedSpots : [spot]
  const spotMap = new Map()

  candidates.forEach(candidate => {
    const name = candidate?.name || candidate?.tAtsNm
    if (!name) return
    const id = getSpotId(candidate)
    spotMap.set(id, {
      id,
      name,
      apiTitle: candidate.api_title || candidate.experienceContent?.api_title || name,
    })
  })

  return [...spotMap.values()]
}

function createCalendar(items, selectedSpots) {
  const spotRates = selectedSpots.map(spot => ({
    ...spot,
    items: items
      .filter(item => isSameSpotName(item.tAtsNm, spot.name) || isSameSpotName(item.tAtsNm, spot.apiTitle))
      .sort((a, b) => String(a.baseYmd).localeCompare(String(b.baseYmd))),
  }))
  const dateKeys = getDateKeys(spotRates)

  if (dateKeys.length === 0) {
    return createFallbackCalendar(selectedSpots)
  }

  const calendar = dateKeys.map(baseYmd => createCalendarDate(baseYmd, spotRates, selectedSpots.length))
  return attachComparableStats(calendar)
}

function getDateKeys(spotRates) {
  const keys = new Set()
  spotRates.forEach(spot => {
    spot.items.forEach(item => {
      if (item.baseYmd) keys.add(item.baseYmd)
    })
  })
  return [...keys].sort((a, b) => String(a).localeCompare(String(b)))
}

function createCalendarDate(baseYmd, spotRates, totalCount) {
  const spotCongestion = spotRates.map(spot => {
    const item = spot.items.find(rateItem => rateItem.baseYmd === baseYmd)
    const rate = toValidRate(item?.cnctrRate)

    return {
      id: spot.id,
      name: spot.name,
      baseYmd,
      cnctrRate: rate,
      hasData: rate !== null,
      sourceItem: item || null,
    }
  })
  const validRates = spotCongestion
    .map(item => item.cnctrRate)
    .filter(rate => rate !== null)
  const averageRate = validRates.length > 0 ? roundToOneDecimal(getAverage(validRates)) : null

  return {
    baseYmd,
    cnctrRate: averageRate,
    averageRate,
    availableCount: validRates.length,
    totalCount,
    coverageKey: spotCongestion.filter(item => item.hasData).map(item => item.id).sort().join('|'),
    isAggregateCongestion: true,
    spotCongestion,
  }
}

function attachComparableStats(calendar) {
  const groups = new Map()
  calendar.forEach(item => {
    if (!item.coverageKey || item.averageRate === null) return
    const group = groups.get(item.coverageKey) || []
    group.push(item)
    groups.set(item.coverageKey, group)
  })

  const eligibleGroups = [...groups.values()].filter(group => group.length >= 2)
  if (!eligibleGroups.length) return calendar

  const bestGroup = eligibleGroups
    .sort((a, b) => {
      const coverageDiff = b[0].availableCount - a[0].availableCount
      if (coverageDiff !== 0) return coverageDiff
      return getLowestAverageRate(a) - getLowestAverageRate(b)
    })[0]
  const comparableAverageRate = roundToOneDecimal(getAverage(bestGroup.map(item => item.averageRate)))
  const comparableKeys = new Set(bestGroup.map(item => item.baseYmd))

  return calendar.map(item => ({
    ...item,
    isRecommendationComparable: comparableKeys.has(item.baseYmd),
    comparableAverageRate: comparableKeys.has(item.baseYmd) ? comparableAverageRate : undefined,
    recommendationCoverageCount: comparableKeys.has(item.baseYmd) ? item.availableCount : undefined,
    recommendationCoveragePartial: comparableKeys.has(item.baseYmd) ? item.availableCount < item.totalCount : undefined,
  }))
}

function getBestDate(calendar) {
  const comparableDates = calendar.filter(item =>
    item.isRecommendationComparable &&
    item.averageRate !== null
  )

  if (comparableDates.length < 2) return null

  return comparableDates.reduce((best, item) =>
    Number(best.averageRate) < Number(item.averageRate) ? best : item
  )
}

function createFallbackCalendar(selectedSpots) {
  return Array.from({ length: FALLBACK_DAY_COUNT }, (_, index) => {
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
      averageRate: null,
      availableCount: 0,
      totalCount: selectedSpots.length,
      coverageKey: '',
      isFallbackDate: true,
      isAggregateCongestion: true,
      spotCongestion: selectedSpots.map(spot => ({
        id: spot.id,
        name: spot.name,
        baseYmd,
        cnctrRate: null,
        hasData: false,
        sourceItem: null,
      })),
    }
  })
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
    .replace(/경상북도|경북|경주시|경주/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .trim()
    .toLowerCase()
}

function getSpotId(spot = {}) {
  return String(spot.id || spot.spot_id || spot.tAtsCd || spot.tAtsNm || spot.name)
}

function toValidRate(value) {
  return parseCongestionRate(value)
}

function hasValidRate(value) {
  return parseCongestionRate(value) !== null
}

function getAverage(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function getLowestAverageRate(items) {
  return Math.min(...items.map(item => Number(item.averageRate)))
}

function roundToOneDecimal(value) {
  return Math.round(value * 10) / 10
}

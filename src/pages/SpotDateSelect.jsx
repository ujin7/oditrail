import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import CharacterGuide from '../components/character/CharacterGuide'
import BestDateButton from '../components/spot/BestDateButton'
import CreateCourseButton from '../components/spot/CreateCourseButton'
import DateChoiceGrid from '../components/spot/DateChoiceGrid'
import SpotNoticeBanner from '../components/spot/SpotNoticeBanner'
import { getRegionCharacter } from '../data/regionCharacters'
import { useTripStore } from '../stores/tripStore'
import { getErrorMessage } from '../utils/errors'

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
    <div className="pb-20">
      <div className="bg-emerald-700 px-5 pb-6 pt-12 text-white">
        <button onClick={() => navigate('/spot-select')} className="mb-2 text-sm text-emerald-300">
          ← 관광지 다시 선택
        </button>
        <h1 className="text-2xl font-bold">날짜 선택</h1>
        <p className="mt-1 text-sm text-emerald-200">혼잡도가 낮은 날을 고르면 코스를 만들어드려요.</p>
      </div>

      <div className="px-5 mt-5">
        <div className="mb-4">
          <CharacterGuide
            character={character}
            message={`${selectedSpot.name}을 중심으로 날짜를 골라볼게요. 선택한 장소들은 코스 후보로 함께 반영할게요.`}
            mood="guide"
          />
        </div>

        <section className="mb-4 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-400">선택한 코스 후보</p>
          <h2 className="mt-1 text-lg font-black text-gray-900">{selectedSpot.name}</h2>
          {selectedSpots.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {selectedSpots.map(spot => (
                <span key={spot.name} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  {spot.name}
                </span>
              ))}
            </div>
          )}
        </section>

        {calendar.length === 0 && (
          <SpotNoticeBanner
            title="선택 가능한 날짜가 없습니다."
            body="관광지 목록으로 돌아가 다른 중심 관광지를 선택해보세요."
          />
        )}

        <BestDateButton bestDate={bestDate} onSelect={setSelectedDate} />

        <DateChoiceGrid
          calendar={calendar}
          selectedDate={selectedDate}
          recommendedDate={bestDate}
          onSelect={setSelectedDate}
        />

        <CreateCourseButton
          selectedDate={selectedDate}
          centerSpot={centerSpot}
          onConfirm={handleConfirm}
        />
      </div>
    </div>
  )
}

function getCalendar(items, spotName) {
  return items
    .filter(item => item.tAtsNm === spotName)
    .sort((a, b) => a.baseYmd.localeCompare(b.baseYmd))
}

function getBestDate(calendar) {
  if (!calendar.length) return null
  return calendar.reduce((best, item) => (best.cnctrRate < item.cnctrRate ? best : item))
}

function normalizeCenterSpot(spot) {
  if (!spot) return null
  return {
    ...spot,
    tAtsNm: spot.name,
  }
}

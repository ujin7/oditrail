// 관광지 선택 페이지: 사용자가 특정 관광지를 선택하는 화면
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import CharacterGuide from '../components/character/CharacterGuide'
import AudioCenterSpotCard from '../components/spot/AudioCenterSpotCard'
import BestDateButton from '../components/spot/BestDateButton'
import CreateCourseButton from '../components/spot/CreateCourseButton'
import DateChoiceGrid from '../components/spot/DateChoiceGrid'
import SelectedSpotHeader from '../components/spot/SelectedSpotHeader'
import SpotList from '../components/spot/SpotList'
import SpotNoticeBanner from '../components/spot/SpotNoticeBanner'
import { FEATURED_REGIONS } from '../data/regions'
import { getRegionCharacter } from '../data/regionCharacters'
import { useTripStore } from '../stores/tripStore'
import { createAudioCenterSpotPayload, getAudioCenterSpots, getUniqueSpots } from '../utils/audioCourse'
import { getErrorMessage, withFallback } from '../utils/errors'

// 특정 관광지의 날짜별 혼잡도 정보 목록을 반환하는 함수
function getCalendar(items, spotName) { 
  return items
    .filter(item => item.tAtsNm === spotName)
    .sort((a, b) => a.baseYmd.localeCompare(b.baseYmd))
}

// 관광지 선택 페이지 컴포넌트
export default function SpotSelect() {
  const navigate = useNavigate()
  const region = useTripStore(state => state.selectedRegion)  // 지역 선택 페이지에서 선택한 지역 정보입니다.
  const setSelectedSpotState = useTripStore(state => state.setSelectedSpot)
  const setSelectedDateState = useTripStore(state => state.setSelectedDate)
  const [allItems, setAllItems] = useState([])
  const [spots, setSpots] = useState([])
  const [centerSpotCandidates, setCenterSpotCandidates] = useState([])
  const [centerSpotIndex, setCenterSpotIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [selectedSpot, setSelectedSpot] = useState(null)
  const [selectedSpotIds, setSelectedSpotIds] = useState([])
  const [centerSpot, setCenterSpot] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const character = getRegionCharacter(region)

  // 현재 지역에 오디오 해설이 없는 경우, 다른 지역의 오디오 해설 중심 코스를 불러오는 함수
  const loadFallbackCenterSpots = useCallback(async () => {
    const fallbackRegions = FEATURED_REGIONS.filter(item => item.signguCd !== region.signguCd) // 현재 지역 제외
    // fallbackRegions의 각 지역에 대해 관광지 목록과 오디오 중심 관광지를 병렬로 불러옴
    const loaded = await Promise.all(
      fallbackRegions.map(async item => {
        return withFallback(async () => {
          const data = await getSpotList({ areaCd: item.areaCd, signguCd: item.signguCd })
          return {
            region: item,
            items: data,
            centerSpots: getAudioCenterSpots(data).map(candidate => ({
              ...candidate,
              regionName: item.name,
              areaCd: item.areaCd,
              signguCd: item.signguCd,
            })),
          }
        }, { region: item, items: [], centerSpots: [] }, `오디오 중심 관광지 보강 조회 실패: ${item.name}`)
      })
    )

    return {
      items: loaded.flatMap(item => item.items),
      centerSpots: loaded.flatMap(item => item.centerSpots).sort((a, b) => (a.cnctrRate ?? 999) - (b.cnctrRate ?? 999)),
    }
  }, [region])

  // 현재 지역의 관광지 목록과 오디오 중심 관광지를 불러오는 함수.
  // 오디오 중심 관광지가 없는 경우 loadFallbackCenterSpots를 호출하여 다른 지역의 오디오 해설 코스를 불러옵니다.
  const loadRegion = useCallback(async () => {
    try {
      const currentItems = await getSpotList({ areaCd: region.areaCd, signguCd: region.signguCd })
      const currentSpots = getUniqueSpots(currentItems)
      const localCenterSpots = getAudioCenterSpots(currentItems).map(candidate => ({
        ...candidate,
        regionName: region.name,
        areaCd: region.areaCd,
        signguCd: region.signguCd,
      }))

      let nextItems = currentItems
      let nextCenterSpots = localCenterSpots

      if (localCenterSpots.length === 0) {
        const fallback = await loadFallbackCenterSpots()
        nextItems = [...currentItems, ...fallback.items]
        nextCenterSpots = fallback.centerSpots
        setNotice({
          title: '현재 이 지역은 오디오 해설 중심 코스 제공이 어렵습니다.',
          body: '인근 지역의 오디오 해설 코스를 추천합니다.',
        })
      }

      setAllItems(nextItems)
      setSpots(currentSpots)
      setCenterSpotCandidates(nextCenterSpots)
      setCenterSpotIndex(0)
    } catch (e) {
      setError(getErrorMessage(e, '관광지 목록을 불러오지 못했습니다.'))
    } finally {
      setLoading(false)
    }
  }, [loadFallbackCenterSpots, region])

  useEffect(() => {
    if (!region) {
      navigate('/region-select')
      return
    }

    const timer = setTimeout(loadRegion, 0)
    return () => clearTimeout(timer)
  }, [loadRegion, navigate, region])

  // 사용자가 관광지를 선택했을 때,
  // 해당 관광지가 오디오 해설이 없는 경우 첫 번째 오디오 해설 관광지를 중심 관광지로 설정하고 안내 메시지를 보여줍니다.
  function activateSpot(spot) {
    const nextCenterSpot = spot.hasAudio ? spot : centerSpotCandidates[0]
    setSelectedSpot(spot)
    setCenterSpot(nextCenterSpot || null)
    setCenterSpotIndex(0)
    setSelectedDate(null)

    if (!spot.hasAudio && nextCenterSpot) {
      setNotice({
        title: `${spot.tAtsNm}은 현재 오디오 해설이 없습니다.`,
        body: `${nextCenterSpot.regionName || region.name}의 ${nextCenterSpot.tAtsNm}을 중심 관광지로 추천하고, 선택한 관광지는 보조 방문지로 포함합니다.`,
      })
    }
  }

  function handleSpotToggle(id) {
    const spot = spots.find(item => getSpotId(item) === id)
    if (!spot) return

    const isSelected = selectedSpotIds.includes(id)
    const nextIds = isSelected
      ? selectedSpotIds.filter(item => item !== id)
      : [...selectedSpotIds, id]

    setSelectedSpotIds(nextIds)

    if (!isSelected) {
      activateSpot(spot)
      return
    }

    if (selectedSpot && getSpotId(selectedSpot) === id) {
      const nextActiveSpot = spots.find(item => getSpotId(item) === nextIds[nextIds.length - 1])
      if (nextActiveSpot) {
        activateSpot(nextActiveSpot)
        return
      }

      handleResetSelectedSpot()
    }
  }

  // 추천 후보에서 다음 오디오 해설 관광지를 중심 관광지로 설정하는 함수
  function handleNextCenterSpot() {
    if (centerSpotCandidates.length < 2) return
    const nextIndex = (centerSpotIndex + 1) % centerSpotCandidates.length
    setCenterSpotIndex(nextIndex)
    setCenterSpot(centerSpotCandidates[nextIndex])
    setSelectedDate(null)
  }

  function handleResetSelectedSpot() {
    setSelectedSpot(null)
    setSelectedSpotIds([])
    setCenterSpot(null)
    setSelectedDate(null)
  }

  // 사용자가 추천된 관광지 또는 목록에서 관광지를 선택했을 때 세션에 저장하고 결과 페이지로 이동
  function handleConfirm() {
    setSelectedSpotState(createAudioCenterSpotPayload(centerSpot, centerSpot.regionName || region.name, selectedSpot.hasAudio ? null : selectedSpot))
    setSelectedDateState(selectedDate)
    navigate('/result')
  }

  // 중심 관광지를 기준으로 모든 관광지 데이터에서 날짜별 혼잡도 정보를 가져와서 calendar에 저장합니다.
  const calendar = centerSpot ? getCalendar(allItems, centerSpot.tAtsNm) : []
  const bestDate = calendar.length > 0
    ? calendar.reduce((best, item) => (best.cnctrRate < item.cnctrRate ? best : item))
    : null

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-400">관광지 목록을 불러오는 중...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen px-5">
        <p className="text-red-400 text-center">{error}</p>
      </div>
    )
  }

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <button onClick={() => navigate('/region-select')} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">{region?.name}</h1>
        <p className="text-emerald-200 text-sm mt-1">관광지를 고르면 오디오 중심 코스를 자동 추천합니다.</p>
      </div>

      <div className="px-5 mt-5">
        <div className="mb-4">
          <CharacterGuide
            character={character}
            message={selectedSpot
              ? `${selectedSpot.tAtsNm}을 중심으로 여행길을 준비해볼게요. 함께 들을 수 있는 해설 장소와 덜 붐비는 날짜를 골라볼까요?`
              : `${region?.name || '이 지역'}에서는 제가 안내해드릴게요. 먼저 함께 둘러보고 싶은 관광지를 골라주세요.`}
            mood={selectedSpot ? 'guide' : 'curious'}
          />
        </div>

        {notice && <SpotNoticeBanner title={notice.title} body={notice.body} />}

        {region?.audioNote && !selectedSpot && (
          <SpotNoticeBanner title={region.audioNote} tone="emerald" />
        )}

        <div className={selectedSpot ? 'mb-5' : ''}>
          {selectedSpotIds.length > 0 && (
            <p className="mb-3 text-sm font-bold text-[#1a6b4a]">
              {selectedSpotIds.length}곳을 코스 후보로 담았어요.
            </p>
          )}
          <SpotList spots={spots} selected={selectedSpotIds} onToggle={handleSpotToggle} />
        </div>

        {selectedSpot && (
          <div>
            <SelectedSpotHeader selectedSpot={selectedSpot} onReset={handleResetSelectedSpot} />

            <AudioCenterSpotCard
              centerSpot={centerSpot}
              regionName={region.name}
              canChange={centerSpotCandidates.length > 1}
              onNextCenterSpot={handleNextCenterSpot}
            />

            <BestDateButton bestDate={bestDate} onSelect={setSelectedDate} />

            <DateChoiceGrid
              calendar={calendar}
              selectedDate={selectedDate}
              onSelect={setSelectedDate}
            />

            <CreateCourseButton
              selectedDate={selectedDate}
              centerSpot={centerSpot}
              onConfirm={handleConfirm}
            />
          </div>
        )}
      </div>
    </div>
  )
}

function getSpotId(spot = {}) {
  return String(spot.id || spot.tAtsCd || spot.tAtsNm || spot.name)
}

// 관광지 선택 페이지: 사용자가 특정 관광지를 선택하는 화면
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import { FEATURED_REGIONS } from '../data/regions'
import { useTripStore } from '../stores/tripStore'
import { createAudioCenterSpotPayload, getAudioCenterSpots, getUniqueSpots } from '../utils/audioCourse'
import { formatDateYmd, getCongestionColor, getCongestionLabel } from '../utils/congestion'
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
  const [centerSpot, setCenterSpot] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)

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
  function handleSpotSelect(spot) {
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

  // 추천 후보에서 다음 오디오 해설 관광지를 중심 관광지로 설정하는 함수
  function handleNextCenterSpot() {
    if (centerSpotCandidates.length < 2) return
    const nextIndex = (centerSpotIndex + 1) % centerSpotCandidates.length
    setCenterSpotIndex(nextIndex)
    setCenterSpot(centerSpotCandidates[nextIndex])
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
        {notice && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 mb-4">
            <p className="text-sm font-semibold text-amber-800">{notice.title}</p>
            <p className="text-xs text-amber-700 mt-1">{notice.body}</p>
          </div>
        )}

        {region?.audioNote && !selectedSpot && (
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl px-5 py-4 mb-4">
            <p className="text-sm font-semibold text-emerald-800">{region.audioNote}</p>
          </div>
        )}

        {!selectedSpot && (
          <div className="flex flex-col gap-3">
            {spots.length === 0 && (
              <div className="bg-gray-50 border border-gray-100 rounded-2xl px-5 py-6 text-center">
                <p className="text-gray-600 font-semibold">관광지 데이터를 찾지 못했습니다.</p>
                <p className="text-gray-400 text-sm mt-1">다른 지역을 선택해보세요.</p>
              </div>
            )}

            {spots.map(spot => (
              <SpotSelectItem
                key={spot.tAtsNm}
                spot={spot}
                onSelect={handleSpotSelect}
              />
            ))}
          </div>
        )}

        {selectedSpot && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-gray-400">선택 관광지</p>
                <h2 className="font-bold text-gray-800">{selectedSpot.tAtsNm}</h2>
              </div>
              <button
                onClick={() => {
                  setSelectedSpot(null)
                  setCenterSpot(null)
                  setSelectedDate(null)
                }}
                className="text-sm text-gray-400"
              >
                다른 관광지 선택
              </button>
            </div>

            {centerSpot && (
              <div className="bg-white border border-emerald-100 rounded-2xl px-5 py-4 mb-4 shadow-sm">
                <p className="text-xs text-emerald-600 font-semibold mb-1">오디오 중심 관광지</p>
                <p className="text-lg font-bold text-gray-800">{centerSpot.tAtsNm}</p>
                <p className="text-sm text-gray-500">{centerSpot.regionName || region.name}</p>
                {centerSpotCandidates.length > 1 && (
                  <button onClick={handleNextCenterSpot} className="text-sm text-emerald-600 font-semibold mt-3">
                    다른 추천 보기
                  </button>
                )}
              </div>
            )}

            {bestDate && (
              <button
                className="w-full text-left bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 mb-4"
                onClick={() => setSelectedDate(bestDate)}
              >
                <p className="text-xs text-emerald-600 font-semibold mb-1">최적 방문일 추천</p>
                <p className="text-lg font-bold text-emerald-800">{formatDateYmd(bestDate.baseYmd)}</p>
                <p className="text-sm text-emerald-600">
                  중심 관광지 기준 혼잡도 {bestDate.cnctrRate}%로 가장 여유로운 날이에요.
                </p>
              </button>
            )}

            <h3 className="text-sm font-semibold text-gray-500 mb-3">직접 날짜 선택</h3>
            <div className="grid grid-cols-3 gap-2 mb-5">
              {calendar.map(item => (
                <button
                  key={item.baseYmd}
                  onClick={() => setSelectedDate(item)}
                  className={`rounded-xl p-3 text-center transition-all ${getCongestionColor(item.cnctrRate)} ${
                    selectedDate?.baseYmd === item.baseYmd ? 'ring-2 ring-offset-1 ring-emerald-700' : ''
                  }`}
                >
                  <p className="text-xs opacity-80">{item.baseYmd.slice(4, 6)}/{item.baseYmd.slice(6, 8)}</p>
                  <p className="text-sm font-bold mt-1">{getCongestionLabel(item.cnctrRate)}</p>
                  <p className="text-xs opacity-80">{item.cnctrRate}%</p>
                </button>
              ))}
            </div>

            {selectedDate && centerSpot && (
              <button
                onClick={handleConfirm}
                className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base"
              >
                {formatDateYmd(selectedDate.baseYmd)} 오디오 중심 코스 생성
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function SpotSelectItem({ spot, onSelect }) {
  return (
    <button
      onClick={() => onSelect(spot)}
      className="flex items-center justify-between gap-3 bg-white border border-gray-200 rounded-2xl px-5 py-4 shadow-sm active:bg-emerald-50 transition-colors"
    >
      <div className="text-left">
        <p className="font-semibold text-gray-800">{spot.tAtsNm}</p>
        <div className="flex flex-wrap gap-1.5 mt-1">
          <span
            className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
              spot.hasAudio ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-400'
            }`}
          >
            {spot.hasAudio ? '오디오 해설 있음' : '오디오 해설 없음'}
          </span>
        </div>
      </div>
      <span className="text-gray-300 text-xl">›</span>
    </button>
  )
}

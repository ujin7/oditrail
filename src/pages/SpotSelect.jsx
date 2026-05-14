// 관광지 선택 페이지: 사용자가 특정 관광지를 선택하는 화면
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import CharacterGuide from '../components/character/CharacterGuide'
import SpotList from '../components/spot/SpotList'
import SpotNoticeBanner from '../components/spot/SpotNoticeBanner'
import { FEATURED_REGIONS } from '../data/regions'
import { getRegionCharacter } from '../data/regionCharacters'
import { useTripStore } from '../stores/tripStore'
import { createAudioCenterSpotPayload, getAudioCenterSpots, getUniqueSpots } from '../utils/audioCourse'
import { getErrorMessage, withFallback } from '../utils/errors'

// 관광지 선택 페이지 컴포넌트
export default function SpotSelect() {
  const navigate = useNavigate()
  const region = useTripStore(state => state.selectedRegion)  // 지역 선택 페이지에서 선택한 지역 정보입니다.
  const setSelectedSpotState = useTripStore(state => state.setSelectedSpot)
  const [spots, setSpots] = useState([])
  const [centerSpotCandidates, setCenterSpotCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [selectedSpot, setSelectedSpot] = useState(null)
  const [selectedSpotIds, setSelectedSpotIds] = useState([])
  const [centerSpot, setCenterSpot] = useState(null)
  const character = getRegionCharacter(region)
  const selectedSpots = selectedSpotIds
    .map(id => spots.find(spot => getSpotId(spot) === id))
    .filter(Boolean)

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

      let nextCenterSpots = localCenterSpots

      if (localCenterSpots.length === 0) {
        const fallback = await loadFallbackCenterSpots()
        nextCenterSpots = fallback.centerSpots
        setNotice({
          title: '현재 이 지역은 오디오 해설 중심 코스 제공이 어렵습니다.',
          body: '인근 지역의 오디오 해설 코스를 추천합니다.',
        })
      }

      setSpots(currentSpots)
      setCenterSpotCandidates(nextCenterSpots)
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

  function handleResetSelectedSpot() {
    setSelectedSpot(null)
    setSelectedSpotIds([])
    setCenterSpot(null)
  }

  // 사용자가 관광지를 고른 뒤 날짜 선택 페이지로 이동
  function handleContinueToDate() {
    if (!selectedSpot || !centerSpot) return

    const selectedSpots = selectedSpotIds
      .map(id => spots.find(spot => getSpotId(spot) === id))
      .filter(Boolean)

    setSelectedSpotState(createAudioCenterSpotPayload(
      centerSpot,
      centerSpot.regionName || region.name,
      selectedSpot.hasAudio ? null : selectedSpot,
      selectedSpots
    ))
    navigate('/spot-date-select')
  }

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
    <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-[1440px] lg:px-8 lg:py-8 lg:pb-12">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6 lg:rounded-[32px] lg:px-10 lg:pb-10 lg:pt-12 lg:shadow-sm">
        <button onClick={() => navigate('/region-select')} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">{region?.name}</h1>
        <p className="text-emerald-200 text-sm mt-1">관광지를 고르면 오디오 중심 코스를 자동 추천합니다.</p>
      </div>

      <div className="mt-5 px-5 lg:px-0">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div>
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
          </div>

          <aside className="hidden lg:sticky lg:top-28 lg:block">
            <div className="rounded-[28px] border border-gray-100 bg-white p-6 shadow-sm">
              <p className="text-xs font-black text-emerald-700">선택 요약</p>
              <h2 className="mt-2 text-2xl font-black text-gray-950">
                {selectedSpotIds.length > 0 ? `${selectedSpotIds.length}곳 선택됨` : '관광지를 골라주세요'}
              </h2>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-gray-500">
                선택한 장소를 중심으로 날짜와 코스를 이어서 만들어요.
              </p>

              {selectedSpots.length > 0 && (
                <div className="mt-5 flex flex-col gap-2">
                  {selectedSpots.map(spot => (
                    <div key={getSpotId(spot)} className="rounded-2xl bg-gray-50 px-4 py-3">
                      <p className="text-sm font-black text-gray-900">{spot.tAtsNm}</p>
                      <p className="mt-1 text-xs font-semibold text-gray-400">
                        {spot.hasAudio ? '오디오 해설 있음' : '코스 후보'}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5 flex flex-col gap-2">
                <button
                  onClick={handleContinueToDate}
                  disabled={!selectedSpot || !centerSpot}
                  className="rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-black text-white disabled:opacity-40"
                >
                  날짜 선택하기
                </button>
                {selectedSpot && (
                  <button
                    onClick={handleResetSelectedSpot}
                    className="rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-black text-gray-500"
                  >
                    다시 고르기
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>

        {selectedSpot && (
          <div className="lg:hidden">
            <div className="sticky bottom-20 z-20 rounded-3xl border border-emerald-100 bg-white/95 p-4 shadow-xl backdrop-blur">
              <p className="text-sm font-black text-gray-900">관광지 선택 완료</p>
              <p className="mt-1 text-xs font-semibold text-gray-400">
                다음 단계에서 혼잡도가 낮은 날짜를 고르고 코스를 만들어요.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={handleResetSelectedSpot}
                  className="shrink-0 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-black text-gray-500"
                >
                  다시 고르기
                </button>
                <button
                  onClick={handleContinueToDate}
                  disabled={!centerSpot}
                  className="flex-1 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-black text-white disabled:opacity-40"
                >
                  날짜 선택하기
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function getSpotId(spot = {}) {
  return String(spot.id || spot.tAtsCd || spot.tAtsNm || spot.name)
}

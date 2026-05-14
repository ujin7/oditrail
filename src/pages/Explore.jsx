import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import { FEATURED_REGIONS } from '../data/regions'
import { useTripStore } from '../stores/tripStore'
import { getCongestionColor, getCongestionLabel, todayYmd } from '../utils/congestion'
import { withFallback } from '../utils/errors'

export default function Explore() {
  const navigate = useNavigate()
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [userLocation, setUserLocation] = useState(null)
  const setSelectedSpot = useTripStore(state => state.setSelectedSpot)
  const setSelectedDate = useTripStore(state => state.setSelectedDate)

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
        () => setUserLocation(null)
      )
    }

    Promise.all(
      FEATURED_REGIONS.map(async region => {
        return withFallback(async () => {
          const data = await getSpotList({
            areaCd: region.areaCd,
            signguCd: region.signguCd,
          })
          return data
            .filter(item => item.baseYmd === todayYmd())
            .sort((a, b) => a.cnctrRate - b.cnctrRate)
            .slice(0, 3)
            .map(spot => ({
              ...spot,
              regionName: region.name,
              areaCd: region.areaCd,
              signguCd: region.signguCd,
            }))
        }, [], `지금 탐색 지역 조회 실패: ${region.name}`)
      })
    ).then(all => {
      setResults(all.flat().sort((a, b) => a.cnctrRate - b.cnctrRate))
      setLoading(false)
    })
  }, [])

  function handleSelect(spot) {
    setSelectedSpot({
      name: spot.tAtsNm,
      area: spot.regionName,
      areaCd: spot.areaCd,
      signguCd: spot.signguCd,
    })
    setSelectedDate(spot)
    navigate('/result')
  }

  return (
    <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-7xl lg:px-8 lg:py-8 lg:pb-12">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6 lg:rounded-[32px] lg:px-10 lg:pb-10 lg:pt-12 lg:shadow-sm">
        <h1 className="text-2xl font-bold">지금 탐색</h1>
        <p className="text-emerald-200 text-sm mt-1">
          오늘 경북에서 비교적 여유로운 관광지를 보여드려요.
        </p>
        {userLocation && <p className="text-emerald-300 text-xs mt-1">현재 위치 확인됨</p>}
      </div>

      <div className="mt-5 px-5 lg:px-0">
        {loading ? (
          <p className="text-center text-gray-400 mt-10">혼잡도를 불러오는 중...</p>
        ) : (
          <>
            <h2 className="text-sm font-semibold text-gray-500 mb-3">오늘의 여유로운 관광지</h2>
            <div className="grid gap-3 lg:grid-cols-2">
              {results.map((spot, idx) => (
                <button
                  key={`${spot.tAtsNm}-${idx}`}
                  onClick={() => handleSelect(spot)}
                  className="flex items-center justify-between bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm active:bg-emerald-50"
                >
                  <div className="text-left">
                    <p className="text-xs text-gray-400 mb-0.5">{spot.regionName}</p>
                    <p className="font-semibold text-gray-800">{spot.tAtsNm}</p>
                  </div>
                  <div className={`px-3 py-1.5 rounded-xl text-xs font-bold ${getCongestionColor(spot.cnctrRate)}`}>
                    <p>{getCongestionLabel(spot.cnctrRate)}</p>
                    <p>{spot.cnctrRate}%</p>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

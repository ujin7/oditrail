import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import { GreenPageHeader } from '../components/layout'
import { FEATURED_REGIONS } from '../data/regions'
import { useTripStore } from '../stores/tripStore'
import { createSelectedSpotPayload } from '../utils/audioCourse'
import {
  formatCongestionRate,
  getCongestionColor,
  getCongestionLabel,
  parseCongestionRate,
  todayYmd,
} from '../utils/congestion'
import { withFallback } from '../utils/errors'

export default function Explore() {
  const navigate = useNavigate()
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const setSelectedSpot = useTripStore(state => state.setSelectedSpot)
  const setSelectedDate = useTripStore(state => state.setSelectedDate)

  useEffect(() => {
    Promise.all(
      FEATURED_REGIONS.map(async region => {
        return withFallback(async () => {
          const data = await getSpotList({
            areaCd: region.areaCd,
            signguCd: region.signguCd,
          })
          return data
            .filter(item => item.baseYmd === todayYmd())
            .filter(item => parseCongestionRate(item.cnctrRate) !== null)
            .sort((a, b) => parseCongestionRate(a.cnctrRate) - parseCongestionRate(b.cnctrRate))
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
      setResults(all.flat().sort((a, b) => parseCongestionRate(a.cnctrRate) - parseCongestionRate(b.cnctrRate)))
      setLoading(false)
    })
  }, [])

  function handleSelect(spot) {
    setSelectedSpot({ ...createSelectedSpotPayload(spot, spot.regionName), source: 'explore' })
    setSelectedDate(spot)
    navigate('/result')
  }

  return (
    <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-7xl lg:px-8 lg:py-8 lg:pb-12">
      <GreenPageHeader
        title="지금 탐색"
        description="오늘 경북에서 비교적 여유로운 관광지를 보여드려요."
      />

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
                    <p>{formatCongestionRate(spot.cnctrRate)}</p>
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

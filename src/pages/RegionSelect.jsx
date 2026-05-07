// 지역 선택 페이지: 사용자가 방문하고 싶은 경북 지역을 선택하는 화면
import { useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import { FEATURED_REGIONS } from '../data/regions'
import { useTripStore } from '../stores/tripStore'

// 사용자가 방문하고 싶은 지역을 선택하면 세션에 저장하고 관광지 선택 페이지로 이동
export default function RegionSelect() {
  const navigate = useNavigate()  // 페이지 이동 함수
  const setSelectedRegion = useTripStore(state => state.setSelectedRegion)

  // 사용자가 지역을 선택했을 때 세션에 저장하고 관광지 선택 페이지로 이동하는 함수
  function handleSelect(region) { 
    setSelectedRegion(region)
    navigate('/spot-select')
  }

  function prefetchSpotList(region) {
    getSpotList({ areaCd: region.areaCd, signguCd: region.signguCd }).catch(() => {})
  }

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <button onClick={() => navigate('/')} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">지역 선택</h1>
        <p className="text-emerald-200 text-sm mt-1">현재는 경주, 안동, 구미를 중심으로 제공합니다.</p>
      </div>

      <div className="px-5 mt-5 flex flex-col gap-3">
        {FEATURED_REGIONS.map(region => (
          <button
            key={region.signguCd}
            onMouseEnter={() => prefetchSpotList(region)}
            onTouchStart={() => prefetchSpotList(region)}
            onClick={() => handleSelect(region)}
            className="flex items-center justify-between bg-white border border-gray-200 rounded-2xl px-5 py-4 shadow-sm active:bg-emerald-50 transition-colors"
          >
            <div className="text-left">
              <p className="font-semibold text-gray-800">{region.name}</p>
              <p className="text-sm text-gray-400">경상북도</p>
            </div>
            <span className="text-gray-300 text-xl">›</span>
          </button>
        ))}
      </div>
    </div>
  )
}

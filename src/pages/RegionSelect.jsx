// 지역 선택 페이지: 사용자가 방문하고 싶은 경북 지역을 선택하는 화면
import { useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import RegionGuideCard from '../components/character/RegionGuideCard'
import { PageContent, PageHeader, PageShell } from '../components/layout'
import { FEATURED_REGIONS } from '../data/regions'
import { getRegionCharacter } from '../data/regionCharacters'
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
    <PageShell>
      <PageHeader
        title="지역 선택"
        description="여행할 지역을 먼저 고르면, 그 지역의 가이드가 다음 여정을 안내해드려요."
        backLabel="홈으로"
        onBack={() => navigate('/')}
      />

      <PageContent className="flex flex-col gap-4">
        {FEATURED_REGIONS.map(region => {
          const character = getRegionCharacter(region)

          return (
            <RegionGuideCard
              key={region.signguCd}
              region={region}
              character={character}
              onPrefetch={() => prefetchSpotList(region)}
              onSelect={() => handleSelect(region)}
            />
          )
        })}
      </PageContent>
    </PageShell>
  )
}

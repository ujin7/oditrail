import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { GYEONGJU_REGION } from '../data/regions'
import { useTripStore } from '../stores/tripStore'

export default function RegionSelect() {
  const navigate = useNavigate()
  const setSelectedRegion = useTripStore(state => state.setSelectedRegion)

  useEffect(() => {
    setSelectedRegion(GYEONGJU_REGION)
    navigate('/spot-select', { replace: true })
  }, [navigate, setSelectedRegion])

  return (
    <div className="flex h-dvh items-center justify-center px-5">
      <p className="text-center text-sm font-semibold text-gray-400">경주 여행을 준비하는 중...</p>
    </div>
  )
}

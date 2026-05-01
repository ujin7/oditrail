import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { readSession, removeSession } from '../utils/session'

export default function Journey() {
  const navigate = useNavigate()
  const selectedSpot = readSession('selectedSpot')
  const hasSavedJourney = isValidSavedJourney(selectedSpot)

  useEffect(() => {
    if (hasSavedJourney) {
      navigate('/result', { replace: true })
      return
    }

    if (selectedSpot && !hasSavedJourney) {
      removeSession('selectedSpot')
      removeSession('selectedDate')
      removeSession('selectedRegion')
    }
  }, [hasSavedJourney, navigate, selectedSpot])

  if (hasSavedJourney) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-400">저장된 여정을 불러오는 중...</p>
      </div>
    )
  }

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <button onClick={() => navigate('/')} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">여정</h1>
        <p className="text-emerald-200 text-sm mt-1">저장된 코스를 이어서 볼 수 있어요.</p>
      </div>

      <div className="px-5 mt-10 text-center">
        <p className="text-gray-600 font-semibold">아직 선택한 여정이 없습니다.</p>
        <p className="text-gray-400 text-sm mt-2">지역과 관광지를 선택해 체험형 코스를 만들어보세요.</p>
        <button
          onClick={() => navigate('/region-select')}
          className="bg-emerald-600 text-white px-5 py-3 rounded-xl font-bold text-sm mt-5"
        >
          여정 만들기
        </button>
      </div>
    </div>
  )
}

function isValidSavedJourney(spot) {
  return Boolean(spot?.name && spot?.areaCd && spot?.signguCd)
}

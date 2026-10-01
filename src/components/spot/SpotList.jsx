import { useMemo } from 'react'
import SpotSelectItem from './SpotSelectItem'

export default function SpotList({ spots = [], selected = [], onPreview, onToggle, onSelect, imageUrl, regionName }) {
  const selectedIds = useMemo(() => new Set(selected.map(String)), [selected])

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {spots.length === 0 && (
        <div className="rounded-2xl border border-gray-100 bg-gray-50 px-5 py-6 text-center lg:col-span-2">
          <p className="text-gray-600 font-semibold">관광지 데이터를 찾지 못했습니다.</p>
          <p className="text-gray-400 text-sm mt-1">잠시 후 다시 시도하거나 홈에서 경주 여행을 다시 시작해보세요.</p>
        </div>
      )}

      {spots.map(spot => (
        <SpotSelectItem
          key={getSpotId(spot)}
          spot={spot}
          selected={selectedIds.has(getSpotId(spot))}
          onPreview={onPreview}
          onToggle={onToggle}
          onSelect={onSelect}
          imageUrl={imageUrl}
          regionName={regionName}
        />
      ))}
    </div>
  )
}

function getSpotId(spot = {}) {
  return String(spot.id || spot.tAtsCd || spot.tAtsNm || spot.name)
}

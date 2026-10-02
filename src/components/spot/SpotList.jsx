import { useMemo } from 'react'
import SpotSelectItem from './SpotSelectItem'

export default function SpotList({ spots = [], selected = [], onPreview, onToggle, imageUrl, regionName }) {
  const selectedIds = useMemo(() => new Set(selected.map(String)), [selected])

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5">
      {spots.length === 0 && (
        <div className="rounded-2xl border border-[#F4E8D9] bg-white/80 px-5 py-8 text-center shadow-sm md:col-span-2">
          <p className="text-sm font-black text-[#302B29]">검색 결과가 없어요.</p>
          <p className="mt-1 text-xs font-semibold text-[#88644F]">다른 관광지 이름이나 카테고리로 다시 찾아보세요.</p>
        </div>
      )}

      {spots.map(spot => (
        <SpotSelectItem
          key={getSpotId(spot)}
          spot={spot}
          selected={selectedIds.has(getSpotId(spot))}
          onPreview={onPreview}
          onToggle={onToggle}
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

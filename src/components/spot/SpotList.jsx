import { useEffect, useMemo, useRef, useState } from 'react'
import SpotSelectItem from './SpotSelectItem'

const INITIAL_VISIBLE_COUNT = 16
const LOAD_MORE_COUNT = 16

export default function SpotList({ spots = [], selected = [], onPreview, onToggle, onSelect, imageUrl, regionName }) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT)
  const loadMoreRef = useRef(null)
  const selectedIds = useMemo(() => new Set(selected.map(String)), [selected])
  const visibleSpots = spots.slice(0, visibleCount)
  const hasMore = visibleCount < spots.length

  useEffect(() => {
    if (!hasMore || !loadMoreRef.current) return undefined
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      setVisibleCount(count => Math.min(count + LOAD_MORE_COUNT, spots.length))
    }, { rootMargin: '480px 0px' })

    observer.observe(loadMoreRef.current)
    return () => observer.disconnect()
  }, [hasMore, spots.length])

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {spots.length === 0 && (
        <div className="rounded-2xl border border-gray-100 bg-gray-50 px-5 py-6 text-center lg:col-span-2">
          <p className="text-gray-600 font-semibold">관광지 데이터를 찾지 못했습니다.</p>
          <p className="text-gray-400 text-sm mt-1">잠시 후 다시 시도하거나 홈에서 경주 여행을 다시 시작해보세요.</p>
        </div>
      )}

      {visibleSpots.map(spot => (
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

      {hasMore && (
        <div ref={loadMoreRef} className="h-8 lg:col-span-2" aria-hidden="true" />
      )}
    </div>
  )
}

function getSpotId(spot = {}) {
  return String(spot.id || spot.tAtsCd || spot.tAtsNm || spot.name)
}

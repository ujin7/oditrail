import SpotSelectItem from './SpotSelectItem'

export default function SpotList({ spots = [], onSelect }) {
  return (
    <div className="flex flex-col gap-3">
      {spots.length === 0 && (
        <div className="bg-gray-50 border border-gray-100 rounded-2xl px-5 py-6 text-center">
          <p className="text-gray-600 font-semibold">관광지 데이터를 찾지 못했습니다.</p>
          <p className="text-gray-400 text-sm mt-1">다른 지역을 선택해보세요.</p>
        </div>
      )}

      {spots.map(spot => (
        <SpotSelectItem
          key={spot.tAtsNm}
          spot={spot}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}

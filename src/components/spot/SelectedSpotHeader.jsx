export default function SelectedSpotHeader({ selectedSpot, onReset }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div>
        <p className="text-xs text-gray-400">선택 관광지</p>
        <h2 className="font-bold text-gray-800">{selectedSpot.tAtsNm}</h2>
      </div>
      <button
        onClick={onReset}
        className="text-sm text-gray-400"
      >
        다른 관광지 선택
      </button>
    </div>
  )
}

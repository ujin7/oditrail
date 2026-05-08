export default function SpotSelectItem({ spot, onSelect }) {
  return (
    <button
      onClick={() => onSelect(spot)}
      className="flex items-center justify-between gap-3 bg-white border border-gray-200 rounded-2xl px-5 py-4 shadow-sm active:bg-emerald-50 transition-colors"
    >
      <div className="text-left">
        <p className="font-semibold text-gray-800">{spot.tAtsNm}</p>
        <div className="flex flex-wrap gap-1.5 mt-1">
          <span
            className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
              spot.hasAudio ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-400'
            }`}
          >
            {spot.hasAudio ? '오디오 해설 있음' : '오디오 해설 없음'}
          </span>
        </div>
      </div>
      <span className="text-gray-300 text-xl">›</span>
    </button>
  )
}

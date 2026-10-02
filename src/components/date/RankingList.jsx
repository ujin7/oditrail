import { formatCongestionRate, formatDateYmd, getCongestionColor } from '../../utils/congestion'

export default function RankingList({ spots, onSelect, readonly = false }) {
  return (
    <div className="flex flex-col gap-2">
      {spots.map((spot, idx) => {
        const content = (
          <>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-gray-400 w-5">{idx + 1}</span>
              <div className="text-left">
                <p className="text-sm font-medium text-gray-800">{spot.tAtsNm}</p>
                <p className="text-xs text-gray-400">{spot.regionName} · {formatDateYmd(spot.baseYmd)}</p>
              </div>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full font-semibold ${getCongestionColor(spot.cnctrRate)}`}>
              {formatCongestionRate(spot.cnctrRate)}
            </span>
          </>
        )

        if (readonly) {
          return (
            <div
              key={`${spot.tAtsNm}-${idx}`}
              className="flex items-center justify-between bg-white border border-gray-100 rounded-xl px-4 py-3"
            >
              {content}
            </div>
          )
        }

        return (
          <button
            key={`${spot.tAtsNm}-${idx}`}
            onClick={() => onSelect(spot)}
            className="flex items-center justify-between bg-white border border-gray-100 rounded-xl px-4 py-3 shadow-sm"
          >
            {content}
          </button>
        )
      })}
    </div>
  )
}

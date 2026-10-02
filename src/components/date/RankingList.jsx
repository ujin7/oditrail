import { formatCongestionRate, formatDateYmd, getCongestionColor } from '../../utils/congestion'

export default function RankingList({ spots, onSelect, readonly = false }) {
  return (
    <div className="flex flex-col gap-2">
      {spots.map((spot, idx) => {
        const content = (
          <>
            <div className="flex items-center gap-3">
              <span className="w-5 text-sm font-black text-[#8a817a]">{idx + 1}</span>
              <div className="text-left">
                <p className="text-sm font-black text-[#302B29]">{spot.tAtsNm}</p>
                <p className="text-xs font-semibold text-[#8a817a]">{spot.regionName} · {formatDateYmd(spot.baseYmd)}</p>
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
              className="flex items-center justify-between rounded-2xl border border-[#F4E8D9] bg-white/88 px-4 py-3"
            >
              {content}
            </div>
          )
        }

        return (
          <button
            key={`${spot.tAtsNm}-${idx}`}
            onClick={() => onSelect(spot)}
            className="flex items-center justify-between rounded-2xl border border-[#F4E8D9] bg-white/88 px-4 py-3 text-left shadow-[0_10px_22px_rgba(48,43,41,0.05)] transition-colors hover:border-[#cfe3d9] hover:bg-[#eef6f1]"
          >
            {content}
          </button>
        )
      })}
    </div>
  )
}

import { formatCongestionRate, formatDateYmd, getCongestionColor } from '../../utils/congestion'
import { getCourseItemThumbnailInfo, getTripFallbackImage } from '../../utils/tripImages'

export default function RankingList({ spots, onPreview, onSelect, readonly = false }) {
  return (
    <div className="flex flex-col gap-2">
      {spots.map((spot, idx) => {
        const thumbnail = getCourseItemThumbnailInfo(spot)
        const imageUrl = thumbnail.url || getTripFallbackImage()
        const content = (
          <>
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="w-5 shrink-0 text-sm font-black text-[#8a817a]">{idx + 1}</span>
              <img
                src={imageUrl}
                alt=""
                className="h-16 w-20 shrink-0 rounded-xl bg-[#eef6f1] object-cover"
                loading="lazy"
              />
              <div className="min-w-0 text-left">
                <p className="truncate text-sm font-black text-[#302B29]">{spot.tAtsNm}</p>
                <p className="text-xs font-semibold text-[#8a817a]">{spot.regionName} · {formatDateYmd(spot.baseYmd)}</p>
              </div>
            </div>
            <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${getCongestionColor(spot.cnctrRate)}`}>
              {formatCongestionRate(spot.cnctrRate)}
            </span>
          </>
        )

        if (readonly) {
          return (
            <div
              key={`${spot.spot_id || spot.tAtsNm}-${idx}`}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#F4E8D9] bg-white/88 px-4 py-3 text-left transition-colors hover:border-[#cfe3d9] hover:bg-[#eef6f1]"
            >
              {content}
            </div>
          )
        }

        return (
          <div
            key={`${spot.spot_id || spot.tAtsNm}-${idx}`}
            className="grid w-full gap-3 rounded-2xl border border-[#F4E8D9] bg-white/88 px-4 py-3 text-left shadow-[0_10px_22px_rgba(48,43,41,0.05)] transition-colors hover:border-[#cfe3d9] hover:bg-[#eef6f1] sm:grid-cols-[minmax(0,1fr)_auto]"
          >
            <div className="flex min-w-0 items-center justify-between gap-3">
              {content}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:w-44">
              <button
                type="button"
                onClick={() => onPreview?.(spot)}
                className="ot-btn min-h-10 rounded-xl border border-[#cfe3d9] bg-white px-3 py-2 text-xs text-[#075f5b] shadow-none"
              >
                미리보기
              </button>
              <button
                type="button"
                onClick={() => onSelect?.(spot)}
                className="ot-btn ot-btn-primary min-h-10 rounded-xl px-3 py-2 text-xs shadow-none"
              >
                선택
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

import {
  formatCongestionRate,
  formatDateYmd,
  getCongestionColor,
  getCongestionLabel,
  hasCongestionRate,
} from '../../utils/congestion'
import { getDisplaySpotName } from '../../utils/spotName'

export default function VisitInfoCard({ date, spot }) {
  if (!date) return null
  const displaySpotName = getDisplaySpotName(spot?.name, spot?.area)
  const hasRate = hasCongestionRate(date.cnctrRate)

  return (
    <div className="mb-5 rounded-2xl border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <p className="mb-2 text-xs font-black text-[#075f5b]">방문 정보</p>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg font-black text-[#302B29]">{formatDateYmd(date.baseYmd)}</p>
          <p className="mt-0.5 text-sm font-semibold text-[#6f6259]">{spot?.area} · {displaySpotName}</p>
        </div>
        {hasRate && (
          <div className={`rounded-xl px-3 py-2 text-sm font-black ${getCongestionColor(date.cnctrRate)}`}>
            <p>{getCongestionLabel(date.cnctrRate)}</p>
            <p className="text-xs">{formatCongestionRate(date.cnctrRate)}{date.isAggregateCongestion ? ' 종합' : ''}</p>
          </div>
        )}
      </div>
    </div>
  )
}

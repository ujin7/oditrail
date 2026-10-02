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
    <div className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-5">
      <p className="text-xs text-gray-400 mb-2">방문 정보</p>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg font-bold text-gray-800">{formatDateYmd(date.baseYmd)}</p>
          <p className="text-sm text-gray-500 mt-0.5">{spot?.area} · {displaySpotName}</p>
        </div>
        {hasRate && (
          <div className={`px-3 py-2 rounded-xl text-sm font-bold ${getCongestionColor(date.cnctrRate)}`}>
            <p>{getCongestionLabel(date.cnctrRate)}</p>
            <p className="text-xs">{formatCongestionRate(date.cnctrRate)}{date.isAggregateCongestion ? ' 종합' : ''}</p>
          </div>
        )}
      </div>
    </div>
  )
}

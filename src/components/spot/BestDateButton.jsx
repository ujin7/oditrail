import { formatDateYmd, getCongestionLabel } from '../../utils/congestion'

export default function BestDateButton({ bestDate, onSelect }) {
  if (!bestDate) return null

  return (
    <button
      className="w-full text-left bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 mb-4"
      onClick={() => onSelect(bestDate)}
    >
      <p className="text-xs text-emerald-600 font-semibold mb-1">최적 방문일 추천</p>
      <p className="text-lg font-bold text-emerald-800">{formatDateYmd(bestDate.baseYmd)}</p>
      <p className="text-sm text-emerald-600">
        중심 관광지 기준 {getCongestionLabel(bestDate.cnctrRate)}한 날이에요. 누르면 바로 선택돼요.
      </p>
    </button>
  )
}

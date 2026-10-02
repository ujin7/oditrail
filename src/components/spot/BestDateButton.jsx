import { formatCongestionRate, formatDateYmd, getCongestionLabel } from '../../utils/congestion'

export default function BestDateButton({ bestDate, onSelect }) {
  if (!bestDate) return null
  const partial = bestDate.recommendationCoveragePartial
  const coverageCount = bestDate.recommendationCoverageCount || bestDate.availableCount
  const totalCount = bestDate.totalCount

  return (
    <button
      className="mb-4 w-full rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-left"
      onClick={() => onSelect(bestDate)}
    >
      <p className="mb-1 text-xs font-semibold text-emerald-600">추천 방문일</p>
      <p className="text-lg font-bold text-emerald-800">{formatDateYmd(bestDate.baseYmd)}</p>
      <p className="text-sm font-semibold leading-relaxed text-emerald-600">
        {partial
          ? `${totalCount}곳 중 ${coverageCount}곳의 데이터가 여러 날짜에서 비교 가능해 추천했어요.`
          : `선택한 ${totalCount}곳 모두 데이터가 있는 날짜 중 추천했어요.`}
        {' '}종합 혼잡도 {formatCongestionRate(bestDate.averageRate)} · {getCongestionLabel(bestDate.averageRate)}한 날이에요.
      </p>
    </button>
  )
}

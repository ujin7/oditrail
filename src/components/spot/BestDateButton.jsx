import { formatCongestionRate, formatDateYmd, getCongestionLabel } from '../../utils/congestion'

export default function BestDateButton({ bestDate, onSelect }) {
  if (!bestDate) return null
  const partial = bestDate.recommendationCoveragePartial
  const coverageCount = bestDate.recommendationCoverageCount || bestDate.availableCount
  const totalCount = bestDate.totalCount

  return (
    <button
      className="mb-4 w-full rounded-2xl border border-[#cfe3d9] bg-[#eef6f1] px-5 py-4 text-left shadow-[0_10px_22px_rgba(48,43,41,0.05)] transition-all hover:-translate-y-0.5 hover:border-[#075f5b]"
      onClick={() => onSelect(bestDate)}
    >
      <p className="mb-1 text-xs font-black text-[#075f5b]">추천 방문일</p>
      <p className="text-lg font-black text-[#075f5b]">{formatDateYmd(bestDate.baseYmd)}</p>
      <p className="text-sm font-semibold leading-relaxed text-[#4f776d]">
        {partial
          ? `${totalCount}곳 중 ${coverageCount}곳의 데이터가 여러 날짜에서 비교 가능해 추천했어요.`
          : `선택한 ${totalCount}곳 모두 데이터가 있는 날짜 중 추천했어요.`}
        {' '}종합 혼잡도 {formatCongestionRate(bestDate.averageRate)} · {getCongestionLabel(bestDate.averageRate)}한 날이에요.
      </p>
    </button>
  )
}

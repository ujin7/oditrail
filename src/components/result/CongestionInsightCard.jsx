import { formatCongestionRate, formatDateYmd, getCongestionLabel } from '../../utils/congestion'

export default function CongestionInsightCard({ insight, date }) {
  if (!insight) return null

  return (
    <section className="bg-emerald-50 border border-emerald-100 rounded-2xl px-5 py-4 mb-5">
      <p className="text-xs text-emerald-600 font-semibold mb-2">혼잡도 절약 효과</p>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-emerald-900">{insight.title}</h2>
          <p className="text-pretty-ko text-sm text-emerald-700 mt-2 leading-relaxed">{insight.description}</p>
        </div>
        <div className="bg-white text-emerald-700 px-3 py-2 rounded-xl text-right shrink-0">
          <p className="text-lg font-bold">{formatCongestionRate(insight.currentRate)}</p>
          <p className="text-xs font-semibold">{getCongestionLabel(insight.currentRate)}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-4">
        <div className="bg-white/80 rounded-xl px-3 py-2">
          <p className="text-xs text-emerald-500">평균 혼잡도</p>
          <p className="text-sm font-bold text-emerald-900">{formatCongestionRate(insight.averageRate)}</p>
        </div>
        <div className="bg-white/80 rounded-xl px-3 py-2">
          <p className="text-xs text-emerald-500">선택 날짜</p>
          <p className="text-sm font-bold text-emerald-900">{formatDateYmd(date?.baseYmd)}</p>
        </div>
      </div>
    </section>
  )
}

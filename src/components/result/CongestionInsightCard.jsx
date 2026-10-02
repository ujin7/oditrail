import { formatCongestionRate, formatDateYmd, getCongestionLabel } from '../../utils/congestion'

export default function CongestionInsightCard({ insight, date }) {
  if (!insight) return null

  return (
    <section className="mb-5 rounded-2xl border border-[#cfe3d9] bg-[#eef6f1] px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.05)]">
      <p className="mb-2 text-xs font-black text-[#075f5b]">혼잡도 절약 효과</p>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-[#075f5b]">{insight.title}</h2>
          <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-[#4f776d]">{insight.description}</p>
        </div>
        <div className="shrink-0 rounded-xl bg-white px-3 py-2 text-right text-[#075f5b]">
          <p className="text-lg font-black">{formatCongestionRate(insight.currentRate)}</p>
          <p className="text-xs font-bold">{getCongestionLabel(insight.currentRate)}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-4">
        <div className="rounded-xl bg-white/80 px-3 py-2">
          <p className="text-xs font-bold text-[#4f776d]">평균 혼잡도</p>
          <p className="text-sm font-black text-[#075f5b]">{formatCongestionRate(insight.averageRate)}</p>
        </div>
        <div className="rounded-xl bg-white/80 px-3 py-2">
          <p className="text-xs font-bold text-[#4f776d]">선택 날짜</p>
          <p className="text-sm font-black text-[#075f5b]">{formatDateYmd(date?.baseYmd)}</p>
        </div>
      </div>
    </section>
  )
}

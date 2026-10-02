export default function RecommendationReasonCard({ reasons = [] }) {
  return (
    <section className="mb-5 rounded-2xl border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <p className="mb-2 text-xs font-black text-[#075f5b]">오늘의 추천 이유</p>
      <h2 className="text-lg font-black text-[#302B29]">데이터로 고른 하루 코스예요.</h2>
      <div className="grid grid-cols-1 gap-2 mt-4">
        {reasons.map(reason => (
          <div key={reason.title} className="flex items-start gap-3 rounded-xl border border-[#F4E8D9] bg-[#FFFAF5]/80 px-4 py-3">
            <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${reason.dotClass}`} />
            <div>
              <p className="text-sm font-black text-[#302B29]">{reason.title}</p>
              <p className="text-pretty-ko mt-0.5 text-xs font-semibold leading-relaxed text-[#6f6259]">{reason.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

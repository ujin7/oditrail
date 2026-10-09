export default function RecommendationReasonCard({ className = '', layout = 'grid', reasons = [] }) {
  if (reasons.length === 0) return null
  const isStacked = layout === 'stacked'

  return (
    <section className={`mt-5 rounded-[var(--radius-card)] border border-[#F4E8D9] bg-white/78 px-4 py-4 shadow-[0_8px_18px_rgba(48,43,41,0.04)] lg:mt-0 ${className}`}>
      <p className="text-sm font-black text-[#075f5b]">라온의 추천 이유</p>
      <div className={`mt-3 grid grid-cols-1 gap-3 ${isStacked ? '' : 'sm:grid-cols-3'}`}>
        {reasons.slice(0, 3).map(reason => (
          <div key={reason.title} className="rounded-2xl border border-[#F4E8D9] bg-[#FFFAF5]/80 px-4 py-3">
            <div className="mb-2 flex items-center gap-2">
              <span className={`block h-2.5 w-2.5 rounded-full ${reason.dotClass}`} />
              <p className="text-sm font-black text-[#302B29]">{reason.title}</p>
            </div>
            <p className="text-pretty-ko mt-1 text-xs font-semibold leading-relaxed text-[#6f6259]">
              {reason.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function RecommendationReasonCard({ reasons = [] }) {
  return (
    <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-5">
      <p className="text-xs text-gray-400 mb-2">오늘의 추천 이유</p>
      <h2 className="text-lg font-bold text-gray-800">데이터로 고른 하루 코스예요.</h2>
      <div className="grid grid-cols-1 gap-2 mt-4">
        {reasons.map(reason => (
          <div key={reason.title} className="flex items-start gap-3 bg-gray-50 rounded-xl px-4 py-3">
            <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${reason.dotClass}`} />
            <div>
              <p className="text-sm font-semibold text-gray-800">{reason.title}</p>
              <p className="text-pretty-ko text-xs text-gray-500 mt-0.5 leading-relaxed">{reason.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
